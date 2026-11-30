# The Sixty Dollar Hello: shot plan (voice 46.03 s = 1381 f @ 30 fps), built in the reference style
Style reference: the user's Ref-2.mp4 / Ref-3.mp4 (white bean-head characters, soft shaded 3D world with no ink lines, strong depth of field, one-word captions, a cut every 2-3 s).
Brand: Simclaire beaver icon (brand/icon.png, embedded as brand-data.js), name written "SiM Claire", brand teal #346B68.
**Mascot update (voice unchanged):** the approved cute beaver (characters/simclaire-beaver/) now appears in the Simclaire shots: cabin1/cabin2 (pops up beside Lia's phone, waves then thumbs up and winks), norm2 (points at the price tag), fin1/fin2 (waves, then thumbs up beside Sam), and the end card (big animated beaver above the SiM Claire wordmark and simclaire.com). The real logo icon still shows on the phone screens.
Cast: **Sam** (blue top, red cap, yellow backpack), **Lia** (teal top, brown hair), **Mom** (pink dress), the **phone** (a prop with a face; sneaky eyes while it runs up the bill).
Locations (world.js, shown per shot via `loc`): piazza (Rome square: fountain, gelato cart, arena in the distance, plane overhead) · kitchen · hotel room · plane cabin · stage (receipt/scale gags) · end card.

| shot | frames | voice | what happens |
|---|---|---|---|
| hook1 | 0-56 | I said hello in Italy. | Sam waves "ciao" in the piazza, fast push-in |
| hook2 | 57-120 | It cost me sixty dollars. | close-up; giant $60 stamp slams on "sixty" (f 93, flash + camera kick), Sam goes shocked |
| land | 121-165 | I landed in Rome | a plane crosses the sky above the rooftops |
| tap | 166-204 | and sent one message to my mom: ciao! | Sam taps his phone (it has a face), a "ciao!" bubble pops |
| mom | 205-262 | ... / Just one word. | Mom's kitchen: the bubble flies in, her phone buzzes, she waves, heart |
| pocket | 263-322 | But my phone had been busy too. | Sam strolls toward camera, the phone at his hip grins sneakily |
| swarm1 | 323-420 | Updates. Maps. Photos backing up. Even email | app icons (update, map, photo, mail) pop out one per word, coins trail up; orbiting camera |
| swarm2 | 421-531 | all day. All on roaming data, quietly counting. | low camera, more icons, ROAMING tag, a stream of coins floating to the sky |
| gelato | 532-612 | I was eating gelato. I had no idea. | Sam at the gelato cart, the swarm behind him, his scoop falls on "no idea" |
| cal | 613-672 | A week later, the bill arrives. | hotel room, calendar flips DAY 1..7, an envelope slides under the door |
| bill | 673-724 | Sixty dollars. | the receipt unrolls, $60 stamp slam (f 706, flash, silence), Sam drops flat |
| diagram | 725-795 | The hello wasn't the expensive part. | "THE BILL" card: a tiny "ciao" line vs a pile of red bars (updates, maps, backups...), $60 total |
| ghost | 796-874 | It was everything my phone said behind my back. | a see-through phone creeps up behind Sam with an email/photo icon |
| lia1 | 875-915 | My friend landed the same day, | a second plane crosses the sky |
| lia2 | 916-954 | with the same phone. | Sam and Lia side by side, two identical phones pop up |
| cabin1 | 955-1010 | But she had a Simclaire eSIM, | plane cabin: Lia's phone turns into the SiM Claire beaver icon + "eSIM", sparkles |
| cabin2 | 1011-1057 | set up before the flight. | close-up, green tick on the eSIM |
| norm1 | 1058-1100 | She used her phone like normal, | Lia in the piazza texting ("hi mom!") |
| norm2 | 1101-1168 | and she knew what she'd pay before she landed. | by the fountain: map pin, a price tag with a green tick (no number), selfie flash |
| scale | 1169-1250 | Her whole week cost a fraction of my hello. | balance scale: Sam's $60 receipt crashes down against Lia's tiny one (f 1204) |
| fin1 | 1251-1329 | Next time, I'll say hello with Simclaire... | Sam taps the eSIM, the beaver icon appears, "SiM Claire" badge pops, sparkles |
| fin2 | 1330-1349 | and keep my sixty dollars. | Sam hugs the coins, big grin |
| end | 1350-1380 | (end) | white flash into the end card: the animated beaver waves, SiM Claire, "Travel eSIMs for 150+ destinations", simclaire.com |
| thumb | 5000 | | Sam shocked under the giant $60 stamp (thumbnail still, not in the video) |

Sound (audio.py, calm, drum-free, `"sfxDb": -12`): playful bed -> hush after the first stamp -> coin-tick build while the phone runs wild -> carefree gelato -> held silence after stamp #2 -> creeping drone -> warm lift for the eSIM -> scale crash -> warm ending. Levels locked to the voice by tools/mix.py (music -5.97 dB, SFX -11.5 dB vs voice).
Captions: captions.ass (viral style, one to three words, key words bigger/mint) burned in at encode.
