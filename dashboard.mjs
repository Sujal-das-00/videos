// Live render dashboard (no dependencies).   node dashboard.mjs [project_dir] [port] [--lan]
// Shows progress, real render speed (s/frame, frames/min), ETA, newest frame, per-shot progress, a speed chart and a
// "play rendered frames at 30 fps" preview. Read-only: it only looks at frames/, out/, web/story.js and render.lock.
import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os'; import { fileURLToPath } from 'url';

const FNAME = /^f(\d{4})\.jpg$/;
export function startDashboard({ proj = process.cwd(), port = 8765, lan = false } = {}) {
  proj = path.resolve(proj);
  const FR = path.join(proj, 'frames'), OUT = path.join(proj, 'out');
  const storyInfo = () => {
    try {
      const s = fs.readFileSync(path.join(proj, 'web', 'story.js'), 'utf8');
      const total = +s.match(/TOTAL\s*=\s*(\d+)/)[1];
      const shots = [...s.matchAll(/id:\s*'(\w+)',\s*a:\s*(\d+),\s*b:\s*(\d+)/g)].map((m) => ({ id: m[1], a: +m[2], b: +m[3] })).filter((x) => x.b < 4000);
      return { total, shots };
    } catch { return { total: 0, shots: [] }; }
  };
  const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
  const status = () => {
    const { total, shots } = storyInfo(), now = Date.now() / 1000;
    const files = [];
    try { for (const n of fs.readdirSync(FR)) { const m = FNAME.exec(n); if (m) { const st = fs.statSync(path.join(FR, n)); if (st.size > 0) files.push([+m[1], st.mtimeMs / 1000]); } } } catch {}
    const byTime = [...files].sort((a, b) => a[1] - b[1]);
    const done = files.length, t = byTime.map((x) => x[1]);
    const win = (i, w) => (i >= w ? (t[i] - t[i - w]) / w : 0);
    const spf = done > 10 ? win(done - 1, Math.min(30, done - 1)) : 0;
    const series = []; for (let i = Math.max(10, done - 150); i < done; i++) series.push(+win(i, 10).toFixed(2));
    let lock = null; try { lock = JSON.parse(fs.readFileSync(path.join(proj, 'render.lock'), 'utf8')); } catch {}
    const running = !!(lock && alive(lock.pid)) || (done > 0 && now - (t[t.length - 1] || 0) < 45 && done < total);
    const have = new Set(files.map((f) => f[0]));
    const lastIdx = byTime.length ? byTime[byTime.length - 1][0] : -1;
    const ready = byTime.filter((x) => now - x[1] > 1.0).map((x) => x[0]);
    const startT = lock ? lock.start / 1000 : (t[0] || now);
    const eta = spf && done < total ? (total - done) * spf : null;
    const shotRows = shots.map((s) => { let d = 0; for (let f = s.a; f <= s.b; f++) if (have.has(f)) d++; return { ...s, done: d, n: s.b - s.a + 1 }; });
    let out = []; try { out = fs.readdirSync(OUT).filter((n) => /\.(mp4|png|jpg)$/.test(n)); } catch {}
    return { total, done, ready_last: ready.length ? Math.max(...ready) : -1, last: lastIdx, running, spf: +spf.toFixed(2), fpm: spf ? +(60 / spf).toFixed(2) : 0,
      elapsed: Math.round(now - startT), eta: eta ? Math.round(eta) : null, eta_clock: eta ? new Date((now + eta) * 1000).toTimeString().slice(0, 5) : null,
      avg_spf: done > 1 ? +((t[t.length - 1] - t[0]) / (done - 1)).toFixed(2) : 0, series, shots: shotRows,
      shot: (shotRows.find((s) => lastIdx >= s.a && lastIdx <= s.b) || {}).id || '', workers: lock ? lock.workers : null,
      load: os.loadavg().map((x) => x.toFixed(1)), cpus: os.cpus().length, out, project: path.basename(proj) };
  };
  const send = (res, code, body, type, cache = 'no-store') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': cache }); res.end(body); };
  const server = http.createServer((req, res) => {
    const p = req.url.split('?')[0];
    try {
      if (p === '/' || p === '/index.html') return send(res, 200, PAGE, 'text/html; charset=utf-8');
      if (p === '/api/status') return send(res, 200, JSON.stringify(status()), 'application/json');
      let m = /^\/frame\/(\d{4})\.jpg$/.exec(p); if (m) return send(res, 200, fs.readFileSync(path.join(FR, `f${m[1]}.jpg`)), 'image/jpeg', 'max-age=3600');
      m = /^\/out\/([\w.\- ]+\.(mp4|png|jpg))$/.exec(p); if (m) return send(res, 200, fs.readFileSync(path.join(OUT, m[1])), { mp4: 'video/mp4', png: 'image/png', jpg: 'image/jpeg' }[m[2]], 'max-age=60');
    } catch {}
    send(res, 404, 'not found', 'text/plain');
  });
  server.on('error', (e) => console.log(e.code === 'EADDRINUSE' ? `dashboard: port ${port} is busy (another dashboard already running?)` : `dashboard error: ${e.message}`));
  server.listen(port, lan ? '0.0.0.0' : '127.0.0.1');
  const urls = [`http://localhost:${port}`];
  if (lan) for (const list of Object.values(os.networkInterfaces())) for (const i of list || []) if (i.family === 'IPv4' && !i.internal) urls.push(`http://${i.address}:${port}`);
  return { server, urls };
}

const PAGE = String.raw`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Render Monitor</title>
<style>
:root{--bg:#0f1117;--card:#181b24;--line:#272b38;--tx:#eceff6;--mut:#8b93a7;--acc:#ffd23f;--ok:#43d17a;--bad:#ff5d5d;--bar:#6c7bff}
@media (prefers-color-scheme: light){:root{--bg:#f3f4f8;--card:#fff;--line:#e0e3ec;--tx:#171a22;--mut:#667089;--acc:#c98d00}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.4 system-ui,Segoe UI,Roboto,sans-serif}
.wrap{max-width:1100px;margin:0 auto;padding:16px}
h1{font-size:18px;margin:0;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.pill{font-size:12px;padding:3px 10px;border-radius:99px;background:var(--line);color:var(--mut)}
.pill.run{background:rgba(67,209,122,.15);color:var(--ok)}.pill.stop{background:rgba(255,93,93,.15);color:var(--bad)}
.dot{width:8px;height:8px;border-radius:50%;background:currentColor;display:inline-block;margin-right:6px}.run .dot{animation:b 1s infinite}@keyframes b{50%{opacity:.2}}
.bar{height:22px;background:var(--line);border-radius:12px;overflow:hidden;margin:14px 0 6px;position:relative}
.bar>i{display:block;height:100%;background:linear-gradient(90deg,var(--bar),var(--acc));width:0;transition:width .6s}
.bar span{position:absolute;inset:0;display:grid;place-items:center;font-weight:700;font-size:13px;color:#fff;text-shadow:0 1px 3px #0008}
.seg{display:flex;height:8px;border-radius:4px;overflow:hidden;margin-bottom:14px;gap:2px}.seg b{background:var(--line)}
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
<h1>Render Monitor <span id="proj" class="pill"></span><span id="st" class="pill"></span><span id="wk" class="pill"></span></h1>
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
 <div><h2>Seconds per frame (10-frame average)</h2><svg id="chart" viewBox="0 0 600 110" preserveAspectRatio="none"></svg>
  <h2>Newest frames</h2><div class="strip" id="strip"></div>
  <h2>Output files</h2><div id="out" class="card" style="color:var(--mut)">none yet</div></div>
</div></div>
<script>
const $=id=>document.getElementById(id);let S=null,mode='live',playing=false,pos=0,speed=1,t0=0,lastShown=-1;
const fmt=s=>{if(s==null)return'–';s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?h+'h '+m+'m':m?m+'m '+x+'s':x+'s'};
const pad=n=>String(n).padStart(4,'0'),src=n=>'/frame/'+pad(n)+'.jpg';
function show(n){if(n<0||n===lastShown)return;lastShown=n;$('img').src=src(n);const t=n/30;$('tag').textContent='frame '+n+' · '+Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')}
async function poll(){try{S=await (await fetch('/api/status')).json()}catch(e){return}
 const p=S.total?S.done/S.total*100:0;$('bar').style.width=p+'%';$('pct').textContent=p.toFixed(1)+'%';
 $('proj').textContent=S.project;const st=$('st'),fin=S.done>=S.total&&S.total;st.className='pill '+(S.running?'run':(fin?'':'stop'));
 st.innerHTML=S.running?'<span class="dot"></span>rendering':(fin?'all frames done':'<span class="dot"></span>not running');
 $('wk').textContent=S.workers?S.workers+' worker'+(S.workers>1?'s':'')+' · '+S.cpus+' CPU threads':S.cpus+' CPU threads';
 $('done').textContent=S.done;$('of').textContent=' / '+S.total;$('spf').textContent=S.spf?S.spf.toFixed(1):'–';$('fpm').textContent=S.fpm||'–';
 $('eta').textContent=fin?'0s':(S.running?fmt(S.eta):'–');$('etac').textContent=S.eta&&S.running?' ≈ '+S.eta_clock:'';
 $('el').textContent=fmt(S.elapsed);$('avg').textContent=S.avg_spf?' avg '+S.avg_spf+'s':'';$('shot').textContent=S.shot||'–';$('load').textContent=' load '+S.load.join(' ');
 const seg=$('seg');if(!seg.children.length&&S.shots.length)S.shots.forEach(s=>{const b=document.createElement('b');b.style.flex=s.n;b.title=s.id;seg.appendChild(b)});
 [...seg.children].forEach((b,i)=>{const s=S.shots[i],f=s.done/s.n*100;b.style.background='linear-gradient(90deg,var(--ok) '+f+'%,var(--line) '+f+'%)';b.title=s.id+' '+s.done+'/'+s.n});
 const d=S.series,mx=Math.max(1,...d)*1.15;$('chart').innerHTML=d.length?'<polyline fill="none" stroke="var(--acc)" stroke-width="2" points="'+d.map((v,i)=>(i/Math.max(1,d.length-1)*600).toFixed(1)+','+(108-v/mx*100).toFixed(1)).join(' ')+'"/><text x="6" y="14" fill="var(--mut)" font-size="11">max '+mx.toFixed(1)+'s</text>':'';
 const n=Math.max(0,S.ready_last);$('strip').innerHTML='';for(let i=0;i<6;i++){const f=n-5+i;if(f>=0){const im=new Image();im.src=src(f);$('strip').appendChild(im)}}
 $('scrub').max=Math.max(0,S.ready_last);if(mode==='live'){$('scrub').value=S.ready_last;show(S.ready_last)}
 $('out').innerHTML=S.out.length?S.out.map(f=>'<a href="/out/'+f+'" target="_blank">'+f+'</a>').join(' · '):'none yet';
}
function tick(ts){if(playing&&S){if(!t0)t0=ts;const adv=(ts-t0)/1000*30*speed;if(adv>=1){pos+=Math.floor(adv);t0=ts;if(pos>S.ready_last)pos=0;$('scrub').value=pos;show(pos)}}requestAnimationFrame(tick)}
const setMode=m=>{mode=m;playing=m==='play';$('bLive').classList.toggle('on',m==='live');$('bPlay').classList.toggle('on',m==='play');t0=0;lastShown=-1};
$('bLive').onclick=()=>setMode('live');$('bPlay').onclick=()=>{if(mode==='play'){setMode('scrub')}else{pos=0;setMode('play')}};
$('bSlow').onclick=e=>{speed=speed===1?0.25:1;e.target.classList.toggle('on',speed!==1)};
$('scrub').oninput=e=>{mode='scrub';playing=false;$('bLive').classList.remove('on');$('bPlay').classList.remove('on');pos=+e.target.value;show(pos)};
poll();setInterval(poll,2000);requestAnimationFrame(tick);
</script></body></html>`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2).filter((x) => !x.startsWith('--'));
  const { urls } = startDashboard({ proj: a[0] || '.', port: +(a[1] || 8765), lan: process.argv.includes('--lan') });
  console.log('Render Monitor:', urls.join('   '));
}
