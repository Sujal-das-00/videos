#!/usr/bin/env python3
"""Live render dashboard.   python3 dashboard.py [project_dir] [port]
Shows progress, real render speed (s/frame, frames/min), ETA, the newest frame, a filmstrip, a speed chart and a
"play rendered frames at 30 fps" preview.  Read-only: it only looks at frames/, out/ and web/story.js."""
import http.server, json, os, re, socketserver, subprocess, sys, time

PROJ = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.getcwd()
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8765
FR, OUT = os.path.join(PROJ, "frames"), os.path.join(PROJ, "out")
FNAME = re.compile(r"^f(\d{4})\.jpg$")


def story_info():
    try:
        s = open(os.path.join(PROJ, "web", "story.js")).read()
        total = int(re.search(r"TOTAL\s*=\s*(\d+)", s).group(1))
        shots = [(m.group(1), int(m.group(2)), int(m.group(3))) for m in re.finditer(r"id:\s*'(\w+)',\s*a:\s*(\d+),\s*b:\s*(\d+)", s)]
        return total, [x for x in shots if x[2] < 4000]
    except Exception:
        return 0, []


def status():
    total, shots = story_info()
    now = time.time()
    files = []
    try:
        for n in os.listdir(FR):
            m = FNAME.match(n)
            if m:
                st = os.stat(os.path.join(FR, n))
                if st.st_size > 0:
                    files.append((int(m.group(1)), st.st_mtime))
    except FileNotFoundError:
        pass
    done = len(files)
    by_time = sorted(files, key=lambda x: x[1])
    deltas = [round(b[1] - a[1], 2) for a, b in zip(by_time, by_time[1:])]
    recent = deltas[-40:]
    # median of the recent per-frame times: robust against pauses (e.g. when you open other heavy apps)
    spf = sorted(recent)[len(recent) // 2] if recent else 0
    running = subprocess.run(["pgrep", "-f", "node render.mjs frames"], capture_output=True).returncode == 0
    last = max((f for f, _ in files), default=-1)
    ready = [f for f, t in by_time if now - t > 1.0]          # skip a frame that may still be being written
    first_t = by_time[0][1] if by_time else now
    remaining = max(0, total - done)
    eta = remaining * spf if spf else None
    shot = next((s[0] for s in shots if s[1] <= last <= s[2]), "")
    try:
        load = open("/proc/loadavg").read().split()[:3]
    except Exception:
        load = []
    mp4 = sorted(n for n in os.listdir(OUT) if n.endswith((".mp4", ".png", ".jpg"))) if os.path.isdir(OUT) else []
    return {
        "total": total, "done": done, "last": last, "ready_last": max(ready) if ready else -1, "running": running,
        "spf": spf, "fpm": round(60 / spf, 2) if spf else 0, "elapsed": round(now - first_t) if by_time else 0,
        "eta": round(eta) if eta else None, "eta_clock": time.strftime("%H:%M", time.localtime(now + eta)) if eta else None,
        "avg_spf": round((by_time[-1][1] - first_t) / max(1, done - 1), 2) if done > 1 else 0,
        "series": deltas[-150:], "shot": shot, "shots": shots, "load": load, "out": mp4, "now": now, "project": os.path.basename(PROJ),
        "missing": [i for i in range(0, last) if i not in {f for f, _ in files}][:20] if last > 0 and not running else [],
    }


PAGE = r"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Render Monitor</title>
<style>
:root{--bg:#0f1117;--card:#181b24;--line:#272b38;--tx:#eceff6;--mut:#8b93a7;--acc:#ffd23f;--ok:#43d17a;--bad:#ff5d5d;--bar:#6c7bff}
@media (prefers-color-scheme: light){:root{--bg:#f3f4f8;--card:#fff;--line:#e0e3ec;--tx:#171a22;--mut:#667089;--acc:#c98d00}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.4 system-ui,Segoe UI,Roboto,sans-serif}
.wrap{max-width:1100px;margin:0 auto;padding:16px}
h1{font-size:18px;margin:0;display:flex;align-items:center;gap:10px}
.pill{font-size:12px;padding:3px 10px;border-radius:99px;background:var(--line);color:var(--mut)}
.pill.run{background:rgba(67,209,122,.15);color:var(--ok)}.pill.stop{background:rgba(255,93,93,.15);color:var(--bad)}
.dot{width:8px;height:8px;border-radius:50%;background:currentColor;display:inline-block;margin-right:6px}.run .dot{animation:b 1s infinite}@keyframes b{50%{opacity:.2}}
.bar{height:22px;background:var(--line);border-radius:12px;overflow:hidden;margin:14px 0 4px;position:relative}
.bar>i{display:block;height:100%;background:linear-gradient(90deg,var(--bar),var(--acc));width:0;transition:width .6s}
.bar span{position:absolute;inset:0;display:grid;place-items:center;font-weight:700;font-size:13px;color:#fff;text-shadow:0 1px 3px #0008}
.seg{display:flex;height:6px;border-radius:4px;overflow:hidden;margin-bottom:14px;gap:2px}.seg b{background:var(--line);position:relative}.seg b.on{background:var(--ok)}.seg b.cur{background:var(--acc)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px}
.card small{color:var(--mut);display:block;font-size:12px;margin-bottom:2px}.card b{font-size:22px;font-variant-numeric:tabular-nums}.card em{font-style:normal;color:var(--mut);font-size:13px}
.main{display:grid;grid-template-columns:minmax(220px,340px) 1fr;gap:14px;align-items:start}
@media(max-width:720px){.main{grid-template-columns:1fr}}
.view{background:#000;border-radius:12px;overflow:hidden;aspect-ratio:9/16;position:relative;border:1px solid var(--line)}
.view img{width:100%;height:100%;object-fit:contain;display:block}
.tag{position:absolute;left:8px;top:8px;background:#000a;color:#fff;border-radius:8px;padding:3px 8px;font-size:12px;font-variant-numeric:tabular-nums}
.ctl{display:flex;gap:8px;margin:10px 0;flex-wrap:wrap}
button{font:inherit;background:var(--card);color:var(--tx);border:1px solid var(--line);border-radius:10px;padding:7px 12px;cursor:pointer}button.on{background:var(--acc);color:#111;border-color:var(--acc);font-weight:700}
input[type=range]{width:100%}
.strip{display:flex;gap:6px;overflow:hidden}.strip img{height:110px;aspect-ratio:9/16;object-fit:cover;border-radius:6px;border:1px solid var(--line)}
svg{width:100%;height:110px;background:var(--card);border:1px solid var(--line);border-radius:12px}
h2{font-size:13px;color:var(--mut);font-weight:600;margin:14px 0 6px;text-transform:uppercase;letter-spacing:.05em}
a{color:var(--acc)}
</style></head><body><div class="wrap">
<h1>Render Monitor <span id="proj" class="pill"></span><span id="st" class="pill"></span></h1>
<div class="bar"><i id="bar"></i><span id="pct">0%</span></div><div class="seg" id="seg"></div>
<div class="grid">
 <div class="card"><small>Frames rendered</small><b id="done">0</b><em id="of"></em></div>
 <div class="card"><small>Render speed</small><b id="spf">–</b><em> s / frame</em></div>
 <div class="card"><small>Throughput</small><b id="fpm">–</b><em> frames / min</em></div>
 <div class="card"><small>Time left</small><b id="eta">–</b><em id="etac"></em></div>
 <div class="card"><small>Elapsed</small><b id="el">–</b><em id="avg"></em></div>
 <div class="card"><small>Current shot</small><b id="shot">–</b><em id="load"></em></div>
</div>
<div class="main">
 <div><div class="view"><img id="img" alt=""><div class="tag" id="tag">waiting…</div></div>
  <div class="ctl"><button id="bLive" class="on">Live</button><button id="bPlay">▶ Play at 30 fps</button><button id="bSlow">0.25×</button></div>
  <input type="range" id="scrub" min="0" max="0" value="0"></div>
 <div><h2>Seconds per frame (last 150 frames)</h2><svg id="chart" viewBox="0 0 600 110" preserveAspectRatio="none"></svg>
  <h2>Newest frames</h2><div class="strip" id="strip"></div>
  <h2>Output files</h2><div id="out" class="card" style="color:var(--mut)">none yet</div></div>
</div></div>
<script>
const $=id=>document.getElementById(id);let S=null,mode='live',playing=false,pos=0,speed=1,t0=0,lastShown=-1;
const fmt=s=>{if(s==null)return'–';s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}h ${m}m`:m?`${m}m ${x}s`:`${x}s`};
const pad=n=>String(n).padStart(4,'0'), src=n=>'/frame/'+pad(n)+'.jpg?v='+(n<S.done-3?0:Date.now()>>11);
function show(n){if(n<0||n===lastShown)return;lastShown=n;$('img').src=src(n);const t=n/30;$('tag').textContent=`frame ${n} · ${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,'0')}`;}
async function poll(){try{S=await (await fetch('/api/status')).json()}catch(e){return}
 const p=S.total?S.done/S.total*100:0;$('bar').style.width=p+'%';$('pct').textContent=p.toFixed(1)+'%';
 $('proj').textContent=S.project;const st=$('st');st.className='pill '+(S.running?'run':(S.done>=S.total&&S.total?'':'stop'));
 st.innerHTML=S.running?'<span class="dot"></span>rendering':(S.done>=S.total&&S.total?'done':'<span class="dot"></span>not running');
 $('done').textContent=S.done;$('of').textContent=' / '+S.total;$('spf').textContent=S.spf?S.spf.toFixed(1):'–';$('fpm').textContent=S.fpm||'–';
 $('eta').textContent=S.running?fmt(S.eta):(S.done>=S.total?'0s':'–');$('etac').textContent=S.eta&&S.running?' ≈ '+S.eta_clock:'';
 $('el').textContent=fmt(S.elapsed);$('avg').textContent=S.avg_spf?` avg ${S.avg_spf}s`:'';$('shot').textContent=S.shot||'–';$('load').textContent=S.load.length?' load '+S.load.join(' '):'';
 const seg=$('seg');if(!seg.children.length&&S.shots.length)S.shots.forEach(s=>{const b=document.createElement('b');b.style.flex=(s[2]-s[1]+1);b.title=s[0];seg.appendChild(b)});
 [...seg.children].forEach((b,i)=>{const s=S.shots[i];b.className=S.last>=s[2]?'on':(S.last>=s[1]?'cur':'')});
 // chart
 const d=S.series,mx=Math.max(1,...d)*1.15;$('chart').innerHTML=d.length?`<polyline fill="none" stroke="var(--acc)" stroke-width="2" points="${d.map((v,i)=>(i/(Math.max(1,d.length-1))*600).toFixed(1)+','+(108-v/mx*100).toFixed(1)).join(' ')}"/><text x="6" y="14" fill="var(--mut)" font-size="11">max ${mx.toFixed(1)}s</text>`:'';
 // strip
 const n=Math.max(0,S.ready_last);$('strip').innerHTML='';for(let i=0;i<6;i++){const f=n-5+i;if(f>=0){const im=new Image();im.src=src(f);im.title='frame '+f;$('strip').appendChild(im)}}
 $('scrub').max=Math.max(0,S.ready_last);if(mode==='live'){$('scrub').value=S.ready_last;show(S.ready_last)}
 $('out').innerHTML=S.out.length?S.out.map(f=>`<a href="/out/${f}" target="_blank">${f}</a>`).join(' · '):'none yet';
}
function tick(ts){if(playing&&S){if(!t0)t0=ts;const adv=(ts-t0)/1000*30*speed;if(adv>=1){const k=Math.floor(adv);pos+=k;t0=ts;if(pos>S.ready_last)pos=0;$('scrub').value=pos;show(pos)}}requestAnimationFrame(tick)}
const setMode=m=>{mode=m;playing=m==='play';$('bLive').classList.toggle('on',m==='live');$('bPlay').classList.toggle('on',m==='play');t0=0;lastShown=-1};
$('bLive').onclick=()=>setMode('live');$('bPlay').onclick=()=>{if(mode==='play'){setMode('scrub')}else{pos=0;setMode('play')}};
$('bSlow').onclick=e=>{speed=speed===1?0.25:1;e.target.classList.toggle('on',speed!==1)};
$('scrub').oninput=e=>{mode='scrub';playing=false;$('bLive').classList.remove('on');$('bPlay').classList.remove('on');pos=+e.target.value;show(pos)};
poll();setInterval(poll,2000);requestAnimationFrame(tick);
</script></body></html>"""


class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def _send(self, code, body, ctype):
        self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store" if ctype.startswith(("application/json", "text/html")) else "max-age=3600"); self.end_headers(); self.wfile.write(body)

    def do_GET(self):
        p = self.path.split("?")[0]
        try:
            if p in ("/", "/index.html"):
                return self._send(200, PAGE.encode(), "text/html; charset=utf-8")
            if p == "/api/status":
                return self._send(200, json.dumps(status()).encode(), "application/json")
            m = re.match(r"^/frame/(f?\d{4})\.jpg$", p)
            if m:
                name = m.group(1) if m.group(1).startswith("f") else "f" + m.group(1)
                return self._send(200, open(os.path.join(FR, name + ".jpg"), "rb").read(), "image/jpeg")
            m = re.match(r"^/out/([\w.\- ]+\.(mp4|png|jpg))$", p)
            if m:
                ct = {"mp4": "video/mp4", "png": "image/png", "jpg": "image/jpeg"}[m.group(2)]
                return self._send(200, open(os.path.join(OUT, m.group(1)), "rb").read(), ct)
        except FileNotFoundError:
            pass
        self._send(404, b"not found", "text/plain")


class S(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == "__main__":
    print(f"Render Monitor for {PROJ} on http://localhost:{PORT}", flush=True)
    S(("127.0.0.1", PORT), H).serve_forever()
