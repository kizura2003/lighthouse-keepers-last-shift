// The Lighthouse Keeper's Last Shift
// An original point-and-click adventure in three painted scenes. Every picture below is
// hand-placed SVG shapes (gradients, silhouettes, rain, waves) drawn by this file — no
// image assets, no libraries, no network. Mara must relight Gullrock Light before the
// storm drives the mail ship Petrel onto the reef.

const $ = (id) => document.getElementById(id);
const sceneEl = $('scene'), maraEl = $('mara'), hotspotsEl = $('hotspots');
const lineEl = $('line'), speakerEl = $('speaker'), objectiveEl = $('objective');
const inventoryEl = $('inventory'), selectedLabel = $('selectedLabel'), hoverLabel = $('hoverLabel');

const ITEMS = {
  key:     { icon: '🔑', name: 'Brass key' },
  oil:     { icon: '🛢️', name: 'Oil can' },
  matches: { icon: '🔥', name: 'Matches' },
  wick:    { icon: '🧵', name: 'Lamp wick' },
  crank:   { icon: '⚙️', name: 'Crank' },
};

const state = {
  scene: 'shore',
  inventory: [],
  selected: null,
  flags: {},
  clicks: 0,
  startedAt: Date.now(),
  finished: false,
};

const OBJECTIVES = {
  shore: 'Objective: get inside the cottage before the storm hits.',
  cottage: 'Objective: find what the lamp needs — the logbook will say.',
  lamp: 'Objective: wick, oil, crank, flame. Light Gullrock before the Petrel reaches the reef.',
  lit: 'Objective: keep the beam turning until dawn.',
};

// ---------- Mara, drawn once and reused as portrait + walker ----------
function maraSvg() {
  return `<svg viewBox="0 0 120 246" aria-hidden="true">
    <ellipse cx="60" cy="238" rx="34" ry="7" fill="rgba(0,0,0,.35)"/>
    <path d="M46 150 L40 228 L56 228 L60 178 L66 228 L82 228 L74 150 Z" fill="#2e3a55"/>
    <path d="M38 224 h20 v10 h-24 z M64 224 h20 l4 10 h-24 z" fill="#1d1409"/>
    <path d="M34 62 Q60 44 86 62 L96 158 Q60 172 24 158 Z" fill="#e8a81c"/>
    <path d="M34 62 Q60 44 86 62 L90 104 Q60 116 30 104 Z" fill="#f4bc33"/>
    <path d="M60 58 L60 164" stroke="#b97d0e" stroke-width="4"/>
    <circle cx="60" cy="84" r="4" fill="#7a5510"/><circle cx="60" cy="108" r="4" fill="#7a5510"/>
    <circle cx="60" cy="132" r="4" fill="#7a5510"/>
    <path d="M30 70 Q8 108 16 142 L32 146 Q34 112 42 88 Z" fill="#d99a16"/>
    <path d="M90 70 Q112 104 104 140 L88 144 Q86 110 78 88 Z" fill="#d99a16"/>
    <circle cx="22" cy="148" r="9" fill="#e8b48c"/><circle cx="98" cy="146" r="9" fill="#e8b48c"/>
    <rect x="84" y="128" width="30" height="38" rx="6" fill="#6b4a22" transform="rotate(8 99 147)"/>
    <circle cx="60" cy="38" r="25" fill="#eebd93"/>
    <path d="M34 40 Q36 8 62 8 Q90 10 87 42 Q76 24 58 25 Q42 26 34 40Z" fill="#5a3421"/>
    <path d="M30 30 Q60 2 92 30 L96 40 Q60 24 26 40Z" fill="#c98a12"/>
    <circle cx="51" cy="40" r="3" fill="#26221e"/><circle cx="70" cy="40" r="3" fill="#26221e"/>
    <path d="M52 53 Q61 58 70 52" stroke="#9c5a3c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="43" cy="49" r="5" fill="#e59a7a" opacity=".7"/><circle cx="78" cy="49" r="5" fill="#e59a7a" opacity=".7"/>
    <path d="M44 62 Q60 74 76 62 L72 82 Q60 88 48 82Z" fill="#8e2f35"/>
  </svg>`;
}
function portraitSvg() {
  return `<svg viewBox="18 0 86 86" aria-hidden="true">
    <rect x="0" y="0" width="140" height="100" fill="#2b3c5f"/>
    <circle cx="88" cy="18" r="9" fill="#f6e7bd"/>
    <path d="M20 86 Q60 58 104 86 L104 100 L20 100Z" fill="#e8a81c"/>
    <circle cx="60" cy="42" r="26" fill="#eebd93"/>
    <path d="M33 44 Q36 10 62 10 Q90 12 87 46 Q76 27 58 28 Q42 29 33 44Z" fill="#5a3421"/>
    <path d="M29 33 Q60 4 93 33 L97 43 Q60 27 25 43Z" fill="#c98a12"/>
    <circle cx="51" cy="44" r="3.2" fill="#26221e"/><circle cx="70" cy="44" r="3.2" fill="#26221e"/>
    <path d="M52 57 Q61 62 70 56" stroke="#9c5a3c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M43 66 Q60 78 77 66 L73 86 Q60 92 47 86Z" fill="#8e2f35"/>
  </svg>`;
}

// ---------- Painted scenes (1280 x 720 stage) ----------
function rainLines(n, seed) {
  let s = '', x = seed;
  for (let i = 0; i < n; i++) {
    x = (x * 9301 + 49297) % 233280;
    const rx = (x / 233280) * 1280, ry = ((i * 137) % 620);
    s += `<line x1="${rx}" y1="${ry}" x2="${rx - 9}" y2="${ry + 30}" stroke="#bcd3f2" stroke-width="2" opacity=".34"/>`;
  }
  return `<g class="rainFall">${s}</g>`;
}
function stars(n, seed) {
  let s = '', x = seed;
  for (let i = 0; i < n; i++) {
    x = (x * 9301 + 49297) % 233280;
    const rx = (x / 233280) * 1280, ry = ((i * 89) % 300) + 12;
    s += `<circle cx="${rx}" cy="${ry}" r="${1 + (i % 3) * .7}" fill="#fdf3da" opacity="${.35 + (i % 5) * .13}"/>`;
  }
  return s;
}

function shoreScene() {
  const lit = state.flags.lit;
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${lit ? '#7d86b8' : '#1b2748'}"/>
      <stop offset=".55" stop-color="${lit ? '#e8a56b' : '#3c4470'}"/>
      <stop offset="1" stop-color="${lit ? '#ffd9a0' : '#7a5a6e'}"/>
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2c4a6e"/><stop offset="1" stop-color="#101f38"/>
    </linearGradient>
    <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".95"/>
      <stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffedb5" stop-opacity=".85"/>
      <stop offset="1" stop-color="#ffedb5" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#sky)"/>
  ${stars(70, 12345)}
  <circle cx="1135" cy="92" r="40" fill="#f6e7bd"/><circle cx="1120" cy="82" r="36" fill="${lit ? '#8b90ba' : '#232f52'}" opacity=".55"/>
  <g fill="#141d38" opacity=".88">
    <ellipse cx="210" cy="86" rx="230" ry="46"/><ellipse cx="560" cy="58" rx="280" ry="52"/>
    <ellipse cx="980" cy="104" rx="300" ry="48"/><ellipse cx="330" cy="132" rx="200" ry="34"/>
  </g>
  <g fill="#232f52" opacity=".8"><ellipse cx="700" cy="128" rx="240" ry="36"/><ellipse cx="120" cy="158" rx="170" ry="30"/></g>
  <rect y="392" width="1280" height="328" fill="url(#sea)"/>
  <g class="waveDrift" stroke="#9fc2e8" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round">
    <path d="M640 440 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0"/>
    <path d="M700 500 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0"/>
    <path d="M660 575 q30 -12 60 0 t60 0 t60 0 t60 0 t60 0 t60 0"/>
    <path d="M760 650 q30 -12 60 0 t60 0 t60 0 t60 0"/>
  </g>
  <path d="M0 720 L0 470 Q240 420 470 452 Q700 486 860 560 L940 720Z" fill="#26304a"/>
  <path d="M0 720 L0 540 Q300 492 560 540 Q760 578 880 660 L920 720Z" fill="#1b2438"/>
  <g fill="#323f5c"><polygon points="60,640 190,586 300,650 240,706 90,706"/>
    <polygon points="700,640 830,596 930,668 860,720 720,720"/>
    <polygon points="430,676 540,640 620,692 560,720 450,720"/></g>
  <g stroke="#e8f2ff" stroke-width="4" fill="none" opacity=".65" stroke-linecap="round">
    <path d="M838 612 q40 -18 84 -4"/><path d="M872 656 q44 -16 88 -2"/><path d="M700 700 q50 -14 96 -2"/>
  </g>
  <!-- cottage -->
  <g>
    <rect x="118" y="330" width="300" height="196" rx="8" fill="#4a3a2e"/>
    <rect x="118" y="330" width="300" height="196" rx="8" fill="none" stroke="#2c2016" stroke-width="5"/>
    <g stroke="#38291d" stroke-width="3" opacity=".7">
      <path d="M118 372 H418 M118 416 H418 M118 460 H418 M118 500 H418"/></g>
    <polygon points="92,338 268,238 444,338" fill="#5e2f2c"/>
    <polygon points="92,338 268,238 444,338 420,338 268,258 116,338" fill="#74393a"/>
    <rect x="352" y="252" width="34" height="66" fill="#6e625a"/>
    <g fill="#cfd8ea" opacity=".55"><circle cx="372" cy="238" r="13"/><circle cx="388" cy="216" r="17"/><circle cx="410" cy="192" r="22"/></g>
    <rect x="150" y="382" width="74" height="74" rx="6" fill="#ffd982"/>
    <rect x="150" y="382" width="74" height="74" rx="6" fill="none" stroke="#2c2016" stroke-width="6"/>
    <path d="M187 382 V456 M150 419 H224" stroke="#2c2016" stroke-width="5"/>
    <circle cx="187" cy="419" r="62" fill="url(#lampGlow)"/>
    <rect x="288" y="372" width="82" height="154" rx="8" fill="#6e4423"/>
    <rect x="288" y="372" width="82" height="154" rx="8" fill="none" stroke="#3d2612" stroke-width="5"/>
    <path d="M288 410 H370 M288 452 H370 M288 494 H370" stroke="#54331a" stroke-width="4"/>
    <circle cx="356" cy="452" r="8" fill="#e8b64c"/><rect x="348" y="468" width="15" height="20" rx="4" fill="#c9962e"/>
    <rect x="276" y="344" width="106" height="24" rx="6" fill="#2c2016"/>
    <text x="329" y="362" text-anchor="middle" font-family="Georgia" font-size="15" fill="#ffd982" letter-spacing="2">KEEPER</text>
  </g>
  <!-- lighthouse -->
  <g>
    <polygon points="742,560 788,210 852,210 896,560" fill="#e9e2d2"/>
    <polygon points="762,420 880,420 890,500 754,500" fill="#b23a3a"/>
    <polygon points="778,300 862,300 870,372 772,372" fill="#b23a3a"/>
    <polygon points="742,560 788,210 820,210 800,560" fill="#cbbfa5" opacity=".65"/>
    <rect x="800" y="452" width="40" height="108" rx="16" fill="#3d2c1c"/>
    <rect x="806" y="338" width="30" height="42" rx="12" fill="#ffd982" stroke="#3d2c1c" stroke-width="4"/>
    <rect x="762" y="186" width="116" height="18" rx="6" fill="#26304a"/>
    <g stroke="#26304a" stroke-width="5"><path d="M772 186 V156 M800 186 V156 M828 186 V156 M856 186 V156"/></g>
    <rect x="782" y="112" width="76" height="52" rx="8" fill="${lit ? '#ffe9a8' : '#33415f'}" stroke="#1b2438" stroke-width="6"/>
    <path d="M820 112 V164 M782 138 H858" stroke="#1b2438" stroke-width="5"/>
    <polygon points="768,114 820,66 872,114" fill="#8e2f35"/>
    ${lit ? `<circle cx="820" cy="138" r="105" fill="url(#lampGlow)"/>
      <g class="beamSweep"><polygon points="820,138 1280,58 1280,238" fill="url(#beam)"/></g>` : ''}
  </g>
  <!-- rowboat, crate, gull post, tide pool -->
  <g transform="translate(0 -84)">
    <path d="M96 612 Q210 656 348 612 L322 662 Q214 692 124 662Z" fill="#7a4a26"/>
    <path d="M96 612 Q210 656 348 612 L340 630 Q216 668 106 630Z" fill="#96602f"/>
    <rect x="168" y="612" width="104" height="14" rx="5" fill="#5e3a1e"/>
    <path d="M286 596 L372 664" stroke="#a97c4a" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="382" cy="670" rx="17" ry="9" fill="#a97c4a" transform="rotate(38 382 670)"/>
    ${state.flags.tookKey ? '' : '<circle cx="222" cy="606" r="10" fill="#ffd24c"/><rect x="228" y="600" width="22" height="7" rx="3" fill="#ffd24c"/>'}
  </g>
  <g transform="translate(0 -78)">
    <rect x="478" y="586" width="92" height="78" rx="6" fill="#8a6238"/>
    <path d="M478 612 H570 M478 640 H570 M524 586 V664" stroke="#64431f" stroke-width="5"/>
    <circle cx="524" cy="578" r="26" fill="none" stroke="#caa96a" stroke-width="9"/>
    <circle cx="524" cy="578" r="13" fill="none" stroke="#a97c34" stroke-width="7"/>
  </g>
  <g transform="translate(0 -64)">
    <rect x="612" y="540" width="14" height="112" fill="#4a3826"/>
    <ellipse cx="620" cy="522" rx="34" ry="20" fill="#eef2f6"/>
    <circle cx="650" cy="506" r="15" fill="#f7fafc"/>
    <polygon points="663,506 688,512 663,518" fill="#f0a832"/>
    <circle cx="654" cy="503" r="3" fill="#1b2438"/>
    <path d="M596 518 Q620 502 646 516 Q622 532 596 518Z" fill="#b9c9d9"/>
    <path d="M614 540 v14 M630 540 v14" stroke="#f0a832" stroke-width="4"/>
  </g>
  <g transform="translate(0 -72)">
    <ellipse cx="1018" cy="652" rx="150" ry="42" fill="#3d6b8e"/>
    <ellipse cx="1018" cy="644" rx="128" ry="33" fill="#5b93b5"/>
    <g stroke="#dff2ff" stroke-width="3" fill="none" opacity=".8"><path d="M940 642 q26 -10 52 0"/><path d="M1024 656 q26 -10 52 0"/></g>
    <polygon points="884,664 956,612 1010,664" fill="#323f5c"/>
    <polygon points="1060,668 1136,614 1196,668" fill="#2a3752"/>
    ${state.flags.tookOil ? '' : `<g><rect x="986" y="584" width="42" height="52" rx="8" fill="#37506e" stroke="#1b2438" stroke-width="4"/>
      <rect x="998" y="570" width="18" height="16" rx="4" fill="#c9962e"/>
      <path d="M1028 596 q24 8 18 30" stroke="#1b2438" stroke-width="7" fill="none"/>
      <text x="1007" y="616" text-anchor="middle" font-family="Georgia" font-size="15" fill="#ffd982">OIL</text></g>`}
    <path d="M1096 630 l10 -16 10 16 -10 8Z" fill="#e8734a"/><circle cx="1106" cy="624" r="4" fill="#ffd9a0"/>
  </g>
  <path d="M330 540 Q470 586 640 610 Q760 626 820 606" stroke="#8a7a5c" stroke-width="17" fill="none" opacity=".55" stroke-linecap="round"/>
  ${lit ? '' : rainLines(46, 777)}
  </svg>`;
}

function cottageScene() {
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5c4a38"/><stop offset="1" stop-color="#3a2d20"/>
    </linearGradient>
    <radialGradient id="fireGlow"><stop offset="0" stop-color="#ffb35c" stop-opacity=".9"/>
      <stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6e4f2e"/><stop offset="1" stop-color="#45301a"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="540" fill="url(#wall)"/>
  <g stroke="#2e2318" stroke-width="3" opacity=".55">
    <path d="M0 92 H1280 M0 184 H1280 M0 276 H1280 M0 368 H1280 M0 460 H1280"/>
    <path d="M180 0 V92 M460 0 V92 M760 0 V92 M1040 0 V92 M320 92 V184 M620 92 V184 M920 92 V184"/>
  </g>
  <rect y="540" width="1280" height="180" fill="url(#floor)"/>
  <g stroke="#33220f" stroke-width="4" opacity=".7"><path d="M0 588 H1280 M0 640 H1280 M0 688 H1280"/></g>
  <ellipse cx="640" cy="646" rx="330" ry="46" fill="#7a2f35"/>
  <ellipse cx="640" cy="646" rx="292" ry="36" fill="#93404a"/>
  <ellipse cx="640" cy="646" rx="240" ry="27" fill="#7a2f35"/>
  <!-- window with the storm -->
  <g>
    <rect x="512" y="66" width="220" height="196" rx="12" fill="#22365c"/>
    <circle cx="668" cy="112" r="24" fill="#f6e7bd"/>
    <g fill="#141d38"><ellipse cx="580" cy="104" rx="90" ry="24"/><ellipse cx="676" cy="140" rx="82" ry="20"/></g>
    <path d="M512 226 Q580 204 640 226 T732 226 V262 H512Z" fill="#2c4a6e"/>
    <g stroke="#cfe2f6" stroke-width="2" opacity=".6">
      <path d="M548 90 l-8 26 M596 80 l-8 26 M644 96 l-8 26 M692 84 l-8 26 M572 150 l-8 26 M628 156 l-8 26 M688 162 l-8 26"/></g>
    <rect x="512" y="66" width="220" height="196" rx="12" fill="none" stroke="#2c2016" stroke-width="10"/>
    <path d="M622 66 V262 M512 164 H732" stroke="#2c2016" stroke-width="7"/>
    <path d="M492 52 h260 l-18 30 h-224Z" fill="#8e2f35"/>
  </g>
  <!-- fireplace -->
  <g>
    <rect x="66" y="196" width="300" height="344" rx="10" fill="#6e625a"/>
    <g fill="#7d7168"><rect x="84" y="220" width="76" height="40" rx="7"/><rect x="176" y="220" width="76" height="40" rx="7"/>
      <rect x="268" y="220" width="76" height="40" rx="7"/><rect x="120" y="276" width="76" height="40" rx="7"/>
      <rect x="228" y="276" width="76" height="40" rx="7"/></g>
    <rect x="48" y="178" width="336" height="26" rx="8" fill="#4a3220"/>
    <path d="M126 540 V410 Q216 348 306 410 V540Z" fill="#241408"/>
    <circle cx="216" cy="462" r="118" fill="url(#fireGlow)"/>
    <g class="flameFlicker">
      <path d="M216 382 Q258 448 240 506 Q216 528 192 506 Q174 448 216 382Z" fill="#f07f2e"/>
      <path d="M216 420 Q242 464 230 502 Q216 516 202 502 Q190 464 216 420Z" fill="#ffc94c"/>
      <path d="M216 458 Q230 482 222 502 Q216 508 210 502 Q202 482 216 458Z" fill="#fff0b0"/>
    </g>
    <path d="M158 522 L276 498 M164 500 L268 526" stroke="#4a2c14" stroke-width="17" stroke-linecap="round"/>
    ${state.flags.tookMatches ? '' : `<g><rect x="286" y="140" width="58" height="38" rx="5" fill="#b23a3a" stroke="#5e1f1f" stroke-width="3"/>
      <circle cx="315" cy="159" r="11" fill="#ffd24c"/><path d="M315 148 q8 10 0 20 q-8 -10 0 -20Z" fill="#f07f2e"/></g>`}
    <g><rect x="104" y="132" width="16" height="46" fill="#f3e9d2"/><circle cx="112" cy="124" r="8" fill="#ffc94c"/>
      <rect x="150" y="142" width="13" height="36" fill="#e8dcc0"/><circle cx="156" cy="135" r="7" fill="#ffc94c"/></g>
    <path d="M96 204 q-6 54 10 92 M336 204 q6 54 -10 92" stroke="#8e2f35" stroke-width="8" fill="none"/>
  </g>
  <!-- desk with logbook -->
  <g>
    <rect x="452" y="442" width="340" height="26" rx="7" fill="#5e3f22"/>
    <rect x="478" y="468" width="24" height="86" fill="#4a3220"/><rect x="742" y="468" width="24" height="86" fill="#4a3220"/>
    <rect x="560" y="468" width="124" height="52" rx="6" fill="#6e4a28"/><circle cx="622" cy="494" r="7" fill="#e8b64c"/>
    <g transform="rotate(-4 622 420)">
      <path d="M540 448 Q582 428 622 448 Q662 428 704 448 V396 Q662 378 622 396 Q582 378 540 396Z" fill="#f3e9d2"/>
      <path d="M622 396 V448" stroke="#c9b98f" stroke-width="4"/>
      <g stroke="#7a6a4c" stroke-width="3" stroke-linecap="round">
        <path d="M556 404 h48 M556 418 h52 M556 432 h42 M640 404 h48 M640 418 h52 M640 432 h42"/></g>
      <path d="M540 448 Q582 428 622 448 Q662 428 704 448 L704 458 Q662 440 622 458 Q582 440 540 458Z" fill="#8e2f35"/>
    </g>
    <g><rect x="478" y="392" width="34" height="50" rx="7" fill="#37506e"/>
      <circle cx="495" cy="382" r="15" fill="url(#fireGlow)"/><circle cx="495" cy="384" r="7" fill="#ffd982"/></g>
    <circle cx="742" cy="424" r="19" fill="#eef2f6"/><path d="M758 416 q20 4 8 18" stroke="#eef2f6" stroke-width="6" fill="none"/>
    <path d="M736 398 q6 -12 0 -22 M752 398 q6 -12 0 -22" stroke="#cfd8ea" stroke-width="4" fill="none" opacity=".8"/>
  </g>
  <!-- shelf, portrait, cupboard -->
  <g>
    <rect x="806" y="150" width="190" height="14" rx="5" fill="#4a3220"/>
    <g><rect x="826" y="104" width="30" height="46" rx="7" fill="#7a9e7e"/><rect x="866" y="92" width="34" height="58" rx="7" fill="#b2783a"/>
      <rect x="910" y="110" width="28" height="40" rx="7" fill="#5b7fa6"/><rect x="946" y="98" width="32" height="52" rx="7" fill="#93404a"/></g>
    <rect x="836" y="196" width="132" height="150" rx="8" fill="#22365c" stroke="#c9a45c" stroke-width="7"/>
    <circle cx="902" cy="248" r="30" fill="#eebd93"/>
    <path d="M872 250 Q876 214 904 214 Q932 216 930 252 Q918 232 900 233 Q884 234 872 250Z" fill="#3a3a3a"/>
    <path d="M862 346 Q902 292 942 346Z" fill="#2e3a55"/>
    <path d="M886 300 h32 l-6 30 h-20Z" fill="#e9e2d2"/>
    <text x="902" y="368" text-anchor="middle" font-family="Georgia" font-size="14" fill="#e8c98a" font-style="italic">Keeper before me</text>
  </g>
  <g>
    <rect x="1024" y="238" width="176" height="306" rx="10" fill="#5e3f22"/>
    <rect x="1024" y="238" width="176" height="306" rx="10" fill="none" stroke="#38250f" stroke-width="6"/>
    <path d="M1112 238 V544" stroke="#38250f" stroke-width="6"/>
    <rect x="1044" y="262" width="48" height="112" rx="6" fill="#6e4a28"/><rect x="1132" y="262" width="48" height="112" rx="6" fill="#6e4a28"/>
    <rect x="1044" y="402" width="48" height="112" rx="6" fill="#6e4a28"/><rect x="1132" y="402" width="48" height="112" rx="6" fill="#6e4a28"/>
    <circle cx="1096" cy="396" r="8" fill="#e8b64c"/><circle cx="1128" cy="396" r="8" fill="#e8b64c"/>
    <polygon points="1012,244 1112,196 1212,244" fill="#4a3220"/>
  </g>
  <!-- cat on the rug -->
  <g transform="translate(858 542)">
    <ellipse cx="0" cy="16" rx="58" ry="24" fill="#3a3f4a"/>
    <circle cx="-46" cy="-2" r="24" fill="#454b58"/>
    <polygon points="-64,-18 -58,-40 -44,-22" fill="#454b58"/><polygon points="-38,-22 -26,-40 -20,-16" fill="#454b58"/>
    <circle cx="-54" cy="-4" r="3.4" fill="#ffd24c"/><circle cx="-38" cy="-4" r="3.4" fill="#ffd24c"/>
    <path d="M-52 8 q6 5 12 0" stroke="#e8b48c" stroke-width="3" fill="none"/>
    <g class="catTail"><path d="M54 10 Q96 -6 92 -44" stroke="#3a3f4a" stroke-width="15" fill="none" stroke-linecap="round"/></g>
    <path d="M-30 34 h44 M-14 40 h44" stroke="#2c3038" stroke-width="9" stroke-linecap="round"/>
  </g>
  <!-- stairs door -->
  <g>
    <rect x="392" y="300" width="86" height="244" rx="40" fill="#31456b"/>
    <rect x="392" y="300" width="86" height="244" rx="40" fill="none" stroke="#1d2c47" stroke-width="6"/>
    <g stroke="#9fc2e8" stroke-width="5" opacity=".8"><path d="M408 486 h54 M408 442 h54 M408 398 h54"/></g>
    <circle cx="462" cy="430" r="8" fill="#e8b64c"/>
    <text x="435" y="282" text-anchor="middle" font-family="Georgia" font-size="15" fill="#ffe9bb" letter-spacing="2">TO THE LAMP</text>
  </g>
  </svg>`;
}

function lampScene() {
  const lit = state.flags.lit;
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="nightSea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${lit ? '#5f6fa8' : '#1b2748'}"/>
      <stop offset=".6" stop-color="${lit ? '#c97e5e' : '#33415f'}"/>
      <stop offset="1" stop-color="#16263f"/>
    </linearGradient>
    <radialGradient id="lensGlow"><stop offset="0" stop-color="#fff3c4" stop-opacity=".98"/>
      <stop offset=".55" stop-color="#ffd982" stop-opacity=".55"/>
      <stop offset="1" stop-color="#ffd982" stop-opacity="0"/></radialGradient>
    <linearGradient id="beamL" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stop-color="#ffedb5" stop-opacity=".8"/><stop offset="1" stop-color="#ffedb5" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="beamR" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffedb5" stop-opacity=".8"/><stop offset="1" stop-color="#ffedb5" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e8b64c"/><stop offset="1" stop-color="#8a5a17"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#nightSea)"/>
  ${stars(46, 4242)}
  <circle cx="150" cy="96" r="34" fill="#f6e7bd"/>
  <g class="waveDrift" stroke="#9fc2e8" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round">
    <path d="M20 470 q30 -12 60 0 t60 0 t60 0"/><path d="M1020 486 q30 -12 60 0 t60 0 t60 0"/>
    <path d="M60 548 q30 -12 60 0 t60 0"/><path d="M1080 560 q30 -12 60 0 t60 0"/>
  </g>
  <!-- the mail ship Petrel, far off -->
  <g transform="translate(1058 428)">
    <path d="M-64 34 L64 34 L44 58 L-42 58Z" fill="#141d38"/>
    <rect x="-30" y="8" width="62" height="26" fill="#1d2c47"/>
    <rect x="22" y="-26" width="13" height="38" fill="#141d38"/>
    <g fill="#ffd982"><circle cx="-16" cy="21" r="4"/><circle cx="2" cy="21" r="4"/><circle cx="20" cy="21" r="4"/></g>
    <path d="M-8 8 V-44 M-8 -44 L34 4 M-8 -44 L-46 4" stroke="#0e1626" stroke-width="5" fill="none"/>
    <circle cx="52" cy="2" r="6" fill="${lit ? '#8fe388' : '#e8734a'}"/>
  </g>
  <g fill="#101a2e"><polygon points="0,720 0,560 180,520 300,620 340,720"/>
    <polygon points="1280,720 1280,540 1100,512 960,626 930,720"/></g>
  <g stroke="#e8f2ff" stroke-width="4" fill="none" opacity=".55"><path d="M120 590 q44 -16 88 -2"/><path d="M1060 586 q44 -16 88 -2"/></g>
  <!-- gallery glass and iron frame -->
  <g stroke="#1b2438" stroke-width="14">
    <path d="M196 720 V120 M420 720 V64 M640 720 V48 M860 720 V64 M1084 720 V120"/>
    <path d="M120 150 Q640 30 1160 150" fill="none"/>
  </g>
  <polygon points="150,120 640,34 1130,120 1060,60 640,-6 220,60" fill="#26304a"/>
  <rect y="612" width="1280" height="108" fill="#2c2016"/>
  <g stroke="#1d1409" stroke-width="4"><path d="M0 648 H1280 M0 684 H1280"/></g>
  <ellipse cx="640" cy="646" rx="400" ry="40" fill="#000" opacity=".28"/>
  ${lit ? `<g class="beamSweep">
      <polygon points="640,300 0,196 0,420" fill="url(#beamL)"/>
      <polygon points="640,300 1280,190 1280,430" fill="url(#beamR)"/></g>` : ''}
  <!-- the great lens -->
  <g>
    <rect x="556" y="508" width="168" height="112" rx="12" fill="url(#brass)"/>
    <rect x="580" y="468" width="120" height="48" rx="10" fill="#6e4a28"/>
    <ellipse cx="640" cy="318" rx="168" ry="196" fill="${lit ? '#ffe9a8' : '#7fa6c9'}" opacity="${lit ? '.95' : '.5'}"/>
    <g fill="none" stroke="${lit ? '#c9962e' : '#4a6b8e'}" stroke-width="7">
      <ellipse cx="640" cy="318" rx="168" ry="196"/><ellipse cx="640" cy="318" rx="132" ry="162"/>
      <ellipse cx="640" cy="318" rx="96" ry="126"/><ellipse cx="640" cy="318" rx="60" ry="88"/>
      <ellipse cx="640" cy="318" rx="28" ry="48"/>
    </g>
    <g stroke="${lit ? '#e8b64c' : '#5b7fa6'}" stroke-width="5" opacity=".85">
      <path d="M478 252 H802 M472 318 H808 M478 384 H802 M512 190 H768 M512 446 H768"/></g>
    ${lit ? `<circle cx="640" cy="318" r="250" fill="url(#lensGlow)"/>
      <g class="flameFlicker"><path d="M640 252 Q676 316 656 366 Q640 384 624 366 Q604 316 640 252Z" fill="#f07f2e"/>
      <path d="M640 292 Q660 328 648 356 Q640 366 632 356 Q620 328 640 292Z" fill="#fff0b0"/></g>`
      : `<rect x="618" y="330" width="44" height="86" rx="10" fill="#37506e"/>
         <path d="M640 330 q-8 -26 6 -40" stroke="#e9e2d2" stroke-width="9" fill="none" stroke-linecap="round"/>`}
    <path d="M500 168 Q640 116 780 168" stroke="#8a5a17" stroke-width="16" fill="none"/>
    <circle cx="640" cy="132" r="17" fill="url(#brass)"/>
  </g>
  <!-- oil reservoir, crank socket, bell, tools -->
  <g>
    <rect x="356" y="470" width="108" height="142" rx="16" fill="#37506e" stroke="#1b2438" stroke-width="6"/>
    <rect x="386" y="440" width="48" height="34" rx="8" fill="url(#brass)"/>
    <rect x="376" y="${state.flags.oilFilled ? 492 : 556}" width="68" height="${state.flags.oilFilled ? 96 : 32}" rx="8" fill="#e8a81c" opacity=".9"/>
    <text x="410" y="634" text-anchor="middle" font-family="Georgia" font-size="16" fill="#ffe9bb">OIL</text>
    <path d="M464 510 Q540 500 580 486" stroke="#8a5a17" stroke-width="11" fill="none"/>
  </g>
  <g>
    <rect x="816" y="470" width="104" height="142" rx="14" fill="#4a3826" stroke="#2c2016" stroke-width="6"/>
    <circle cx="868" cy="528" r="30" fill="#2c2016"/><circle cx="868" cy="528" r="17" fill="url(#brass)"/>
    ${state.flags.crankOn ? `<g stroke="#e8b64c" stroke-width="13" stroke-linecap="round">
        <path d="M868 528 L924 486"/><path d="M924 486 L924 442"/></g>
        <circle cx="924" cy="436" r="14" fill="#8e2f35"/>`
      : '<rect x="858" y="518" width="20" height="20" fill="#14100a"/>'}
    <text x="868" y="634" text-anchor="middle" font-family="Georgia" font-size="15" fill="#ffe9bb">RAISE THE LAMP</text>
  </g>
  <g>
    <path d="M246 300 q34 -52 68 0 l8 34 h-84Z" fill="url(#brass)"/>
    <circle cx="280" cy="346" r="11" fill="#8a5a17"/>
    <path d="M280 238 v-42" stroke="#1b2438" stroke-width="8"/>
    <text x="280" y="384" text-anchor="middle" font-family="Georgia" font-size="14" fill="#cfe2f6">storm bell</text>
  </g>
  <g>
    <rect x="968" y="540" width="150" height="18" rx="6" fill="#5e3f22"/>
    <rect x="986" y="558" width="18" height="56" fill="#4a3220"/><rect x="1082" y="558" width="18" height="56" fill="#4a3220"/>
    <path d="M1000 540 l26 -34 M1032 540 l-8 -40" stroke="#c9d4e6" stroke-width="7" stroke-linecap="round"/>
    <rect x="1052" y="500" width="38" height="40" rx="6" fill="#7a9e7e"/>
  </g>
  ${lit ? '' : rainLines(34, 31337)}
  </svg>`;
}

// ---------- Dialogue, inventory, walking ----------
let typeTimer = null;
function say(line, speaker = 'Mara, keeper of Gullrock Light') {
  speakerEl.textContent = speaker;
  clearInterval(typeTimer);
  if (new URLSearchParams(location.search).has('shot')) { lineEl.textContent = line; return; }
  let i = 0; lineEl.textContent = '';
  typeTimer = setInterval(() => {
    lineEl.textContent = line.slice(0, ++i);
    if (i >= line.length) clearInterval(typeTimer);
  }, 11);
}
function give(id) { if (!state.inventory.includes(id)) state.inventory.push(id); renderInventory(); }
function take(id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
  renderInventory();
}
function has(id) { return state.inventory.includes(id); }
function renderInventory() {
  inventoryEl.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const id = state.inventory[i];
    const b = document.createElement('button');
    b.type = 'button';
    if (id) {
      b.className = 'slot' + (state.selected === id ? ' selected' : '');
      b.innerHTML = `${ITEMS[id].icon}<small>${ITEMS[id].name}</small>`;
      b.title = `${ITEMS[id].name} — click to select, then click where to use it`;
      b.onclick = () => {
        state.selected = state.selected === id ? null : id;
        blip(state.selected ? 660 : 440);
        renderInventory();
        if (state.selected) say(`${ITEMS[id].name}, in hand. Now — where does it belong?`);
      };
    } else {
      b.className = 'slot empty'; b.textContent = '·'; b.disabled = true;
    }
    inventoryEl.appendChild(b);
  }
  selectedLabel.textContent = state.selected ? `Using: ${ITEMS[state.selected].name}` : '';
}
let walkToken = 0;
function walkTo(x, then) {
  const token = ++walkToken;
  const current = parseFloat(maraEl.style.left || '30');
  maraEl.classList.toggle('flip', x < current);
  maraEl.classList.add('walking');
  maraEl.style.left = x + '%';
  setTimeout(() => {
    if (token !== walkToken) return;
    maraEl.classList.remove('walking');
    if (then) then();
  }, Math.min(1150, 260 + Math.abs(x - current) * 16));
}

// ---------- Tiny generated sound (no audio files) ----------
let audio = null, soundOn = false;
function blip(freq, dur = 0.12, type = 'sine', gain = 0.05) {
  if (!soundOn) return;
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
  o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
}
function bell() { blip(392, 1.4, 'sine', 0.09); blip(587, 1.1, 'sine', 0.045); blip(784, 0.8, 'sine', 0.03); }

// ---------- Hotspots and the puzzle chain ----------
function wrongItem(hint) {
  const name = ITEMS[state.selected].name;
  say(`The ${name.toLowerCase()} won't help here. ${hint}`);
  blip(196, 0.18, 'triangle', 0.06);
}
function hotspotsFor(scene) {
  const f = state.flags;
  if (scene === 'shore') return [
    { id: 'boat', x: 17, y: 73, walkX: 24, icon: '⛵', label: f.tookKey ? 'Look at the rowboat' : 'Search the rowboat',
      look: 'My rowboat, hauled above the tide. Something brass glints under the thwart…',
      act() {
        if (state.selected) return wrongItem('Try searching with bare hands.');
        if (!f.tookKey) { f.tookKey = true; give('key'); blip(880, .2); say('The cottage key, exactly where I left it. Under the seat, safe from gulls and weather.'); refresh(); }
        else say('Empty now, except for rainwater and one very smug crab.');
      } },
    { id: 'tidepool', x: 79, y: 72, walkX: 70, icon: '🛢️', label: f.tookOil ? 'Look in the tide pool' : 'Take the oil can',
      look: 'The supply boat left the lamp oil by the tide pool again. Heavy, full, and smelling of paraffin.',
      act() {
        if (state.selected) return wrongItem('Just pick the can up.');
        if (!f.tookOil) { f.tookOil = true; give('oil'); blip(520, .2, 'triangle'); say('A full can of lamp oil. The lamp drinks this stuff on a storm night — good thing they sent plenty.'); refresh(); }
        else say('A starfish is inspecting the pool. We nod to each other, professionals both.');
      } },
    { id: 'door', x: 26, y: 58, walkX: 29, icon: '🚪', label: f.unlocked ? 'Enter the cottage' : 'Cottage door (locked)',
      look: 'Locked tight against the storm. Brass lock, brass key — if only I had one.',
      act() {
        if (!f.unlocked) {
          if (state.selected === 'key' || has('key')) {
            f.unlocked = true; take('key'); blip(740, .25); bell();
            say('Click. Forty years of keepers have turned that same key. In we go, out of the rain.');
            refresh(); setTimeout(() => goScene('cottage', 'Home, for one more night. Fire first, then the lamp — the Petrel is due past the reef by midnight.'), 900);
          } else say('Locked. The key lives under the rowboat seat, where it has lived for eleven years.');
        } else goScene('cottage', 'Back inside, where it is warm and the cat pretends not to have missed me.');
      } },
    { id: 'gull', x: 48, y: 62, walkX: 44, icon: '🕊️', label: 'Talk to the gull',
      look: 'Commodore, the gull. He supervises the rock and accepts payment in crusts.',
      act() { say('Evening, Commodore. Storm coming, ship due, lamp to light. Same as ever.', 'Mara → Commodore the gull'); blip(1180, .14, 'sawtooth', .025); setTimeout(() => say('Kraa. (He approves of the plan.)', 'Commodore the gull'), 1600); } },
    { id: 'crate', x: 41, y: 74, walkX: 38, icon: '📦', label: 'Look in the crate',
      look: 'Rope, spare rope, and emergency rope. The supply boat believes in rope the way sailors believe in weather.',
      act() { say('Rope. More rope. A note: "Good luck on your last shift, Mara." Kind of them. The rope can stay.'); } },
    { id: 'lighthouse', x: 64, y: 34, walkX: 58, icon: '🗼', label: 'Look up at Gullrock Light',
      look: 'Dark, for now. A lighthouse with its lamp out is just a tall house with a secret.',
      act() { say('There she stands. Wick, oil, crank, flame — in that order, the way the logbook says. First, the cottage.'); } },
  ];
  if (scene === 'cottage') return [
    { id: 'matches', x: 24, y: 24, walkX: 22, icon: '🔥', label: f.tookMatches ? 'Look at the mantel' : 'Take the matches',
      look: 'A dry box of matches on the mantel, kept well away from the cat.',
      act() {
        if (state.selected) return wrongItem('Just take them.');
        if (!f.tookMatches) { f.tookMatches = true; give('matches'); blip(880, .18); say('Matches, dry as a sermon. Flame comes last — but it does come.'); refresh(); }
        else say('Two candles and a photograph of the rock in summer. It looks almost friendly in July.');
      } },
    { id: 'logbook', x: 49, y: 59, walkX: 47, icon: '📖', label: 'Read the logbook',
      look: 'Eleven years of my handwriting. Tonight gets the final page.',
      act() {
        f.readLog = true; blip(587, .2, 'triangle');
        say('"Storm procedure, in order: fit the wick, fill the oil, crank the lamp up, then — only then — the flame. Skip a step and she sputters." Noted, past Mara. Thank you.');
      } },
    { id: 'cupboard', x: 87, y: 54, walkX: 80, icon: '🗄️', label: 'Open the supply cupboard',
      look: 'Wicks, tools, spare glass, and things previous keepers swore were essential.',
      act() {
        if (state.selected) return wrongItem('Open it with your hands.');
        if (!f.tookWick) { f.tookWick = true; give('wick'); blip(760, .2); say('A fresh lamp wick, still in its paper sleeve. That is step one, in the satchel.'); }
        else if (!f.tookCrank) { f.tookCrank = true; give('crank'); blip(700, .2); say('And behind the spare glass: the crank handle for raising the lamp. Step three, accounted for.'); }
        else say('Spare glass, a tin of screws, and a harmonica nobody admits to owning.');
        refresh();
      } },
    { id: 'cat', x: 67, y: 75, walkX: 62, icon: '🐈', label: 'Talk to Biscuit the cat',
      look: 'Biscuit, assistant keeper. Duties: warmth, morale, sitting on charts.',
      act() { say('Last shift, Biscuit. You are coming to the mainland with me, so no hiding in the oil store.', 'Mara → Biscuit'); blip(1046, .16, 'sine', .04); setTimeout(() => say('Mrrp. (Negotiations will continue.)', 'Biscuit the cat'), 1500); } },
    { id: 'stairs', x: 34, y: 60, walkX: 36, icon: '🪜', label: 'Climb to the lamp room',
      look: 'Ninety-one steps. I have counted them in every weather there is.',
      act() { goScene('lamp', 'Ninety-one steps, and here she is: the great lens, dark and waiting. Wick, oil, crank, flame.'); } },
    { id: 'fireplace', x: 17, y: 62, walkX: 20, icon: '🪵', label: 'Warm your hands',
      look: 'A good fire. Whoever keeps this rock next will be glad I laid it properly.',
      act() { say('Thirty seconds of warmth. Even a keeper on her last shift is allowed thirty seconds.'); blip(330, .3, 'triangle', .04); } },
    { id: 'outside', x: 6, y: 76, walkX: 10, icon: '🌧️', label: 'Step back outside',
      look: 'The storm is still out there, doing storm things.',
      act() { goScene('shore', 'Rain, wind, and Commodore still on duty. Everything in its place.'); } },
  ];
  return [
    { id: 'burner', x: 50, y: 44, walkX: 44, icon: '🕯️', label: f.wickOn ? 'The lamp burner' : 'Fit the wick',
      look: f.wickOn ? 'The new wick sits neat and trimmed, ready for oil and flame.' : 'The burner, bare. No wick, no flame — that is the first step.',
      act() {
        if (state.selected === 'wick' || (!f.wickOn && has('wick'))) {
          f.wickOn = true; take('wick'); blip(840, .22); say('Wick fitted and trimmed square. Step one done, the way the logbook demands.'); refresh();
        } else if (state.selected === 'matches') lightLamp();
        else if (state.selected) wrongItem('The burner wants its wick first.');
        else say(f.wickOn ? 'Wick fitted. Oil next, then the crank, then flame.' : 'No wick in the burner. There should be a fresh one in the cottage cupboard.');
      } },
    { id: 'reservoir', x: 32, y: 72, walkX: 34, icon: '🛢️', label: f.oilFilled ? 'Oil reservoir (full)' : 'Fill the oil reservoir',
      look: f.oilFilled ? 'Full to the brass line. Enough for the whole storm.' : 'Nearly dry — the gauge needle is sulking at the bottom.',
      act() {
        if (state.selected === 'oil' || (!f.oilFilled && has('oil'))) {
          f.oilFilled = true; take('oil'); blip(494, .3, 'triangle'); say('Oil poured slow and steady, not a drop spilled. Step two. The lamp is thirsty no more.'); refresh();
        } else if (state.selected) wrongItem('The reservoir wants lamp oil.');
        else say(f.oilFilled ? 'Full and gleaming. Crank next, then flame.' : 'Nearly dry. The full oil can is down by the tide pool, where the supply boat left it.');
      } },
    { id: 'crankSocket', x: 68, y: 73, walkX: 64, icon: '⚙️', label: f.crankOn ? 'Turn the crank' : 'Fit the crank handle',
      look: f.crankOn ? 'The crank is on. One good turn raises the lamp into the heart of the lens.' : 'A square socket, waiting for its handle. The handle lives in the cottage cupboard.',
      act() {
        if (!f.crankOn && (state.selected === 'crank' || has('crank'))) {
          f.crankOn = true; take('crank'); blip(622, .25); say('Crank handle on. Now turn — and up she rises into the lens. Step three.'); refresh();
        } else if (f.crankOn && !f.raised) {
          f.raised = true; blip(392, .5, 'triangle', .07); setTimeout(() => blip(523, .4, 'triangle', .06), 220);
          say('Creak, clunk, rise. The lamp sits in the heart of the great lens. All that is left is flame.');
        } else if (state.selected) wrongItem('The socket wants the crank handle.');
        else say(f.raised ? 'Raised and locked. Flame, Mara. Flame.' : 'The socket is empty. Its handle is in the cottage cupboard, behind the spare glass.');
      } },
    { id: 'lens', x: 50, y: 24, walkX: 50, icon: '🔍', label: 'Look through the great lens',
      look: 'A hundred prisms, polished by hand, every one of them. Through the glass the reef looks close enough to touch.',
      act() {
        if (state.selected === 'matches') lightLamp();
        else say('Every prism polished. When she lights, this glass will throw the beam twenty miles over black water.');
      } },
    { id: 'bell', x: 22, y: 43, walkX: 26, icon: '🔔', label: 'Ring the storm bell',
      look: 'For fog, mostly. Tonight, perhaps, for luck.',
      act() { bell(); say('One ring for the Petrel, wherever she is in the dark. Hear that, old girl? Nearly there.'); } },
    { id: 'ship', x: 83, y: 60, walkX: 76, icon: '🚢', label: 'Watch for the Petrel',
      look: 'There — her lights, pitching in the swell, making for the channel between the reefs.',
      act() { say(f.lit ? 'She has seen the beam. Look at her turn — straight and sure for the channel.' : 'The Petrel, right on time and right in danger. Wick, oil, crank, flame — quickly now, Mara.'); } },
    { id: 'downstairs', x: 8, y: 76, walkX: 12, icon: '🪜', label: 'Go back downstairs',
      look: 'Ninety-one steps down. The cat will be pretending she never worried.',
      act() { goScene('cottage', 'Down again. Biscuit opens one eye, confirms I exist, and goes back to sleep.'); } },
  ];
}

function lightLamp() {
  const f = state.flags;
  if (f.lit) { say('She burns steady and bright. My work is done — the rest is dawn.'); return; }
  const missing = [];
  if (!f.wickOn) missing.push('no wick fitted');
  if (!f.oilFilled) missing.push('the reservoir still dry');
  if (!f.raised) missing.push('the lamp not yet raised');
  if (missing.length) {
    blip(175, .35, 'sawtooth', .04);
    say(`The match flares… and dies. Of course: ${missing.join(', ')}. The logbook order, Mara. Wick, oil, crank — then flame.`);
    return;
  }
  f.lit = true; take('matches'); bell();
  setTimeout(() => blip(880, .6, 'sine', .07), 350);
  refresh();
  say('There. THERE she is. Gullrock Light, burning on her keeper\u2019s last shift — and the Petrel turning for home.');
  objectiveEl.textContent = OBJECTIVES.lit;
  const secs = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
  setTimeout(() => {
    state.finished = true;
    $('endingStats').textContent = `Lamp lit in ${Math.floor(secs / 60)}m ${secs % 60}s · ${state.clicks} clicks · one cat, unimpressed`;
    $('ending').hidden = false;
  }, 3400);
}

// ---------- Scene rendering and input ----------
const SCENE_ART = { shore: shoreScene, cottage: cottageScene, lamp: lampScene };
const MARA_HOME = { shore: [30, 20.5], cottage: [52, 19], lamp: [40, 18] };

function refresh() {
  sceneEl.innerHTML = SCENE_ART[state.scene]();
  hotspotsEl.innerHTML = '';
  for (const h of hotspotsFor(state.scene)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hotspot';
    b.style.left = h.x + '%';
    b.style.top = h.y + '%';
    b.dataset.icon = h.icon;
    b.setAttribute('aria-label', h.label);
    b.innerHTML = `<span class="tag">${h.label}</span>`;
    b.addEventListener('mouseenter', () => {
      hoverLabel.hidden = false;
      hoverLabel.textContent = state.selected
        ? `Use ${ITEMS[state.selected].name} → ${h.label}` : h.label;
      hoverLabel.style.left = h.x + '%';
      hoverLabel.style.top = h.y + '%';
    });
    b.addEventListener('mouseleave', () => { hoverLabel.hidden = true; });
    b.addEventListener('click', () => {
      state.clicks++;
      blip(523, .07, 'triangle', .035);
      walkTo(h.walkX, () => h.act());
    });
    b.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      state.clicks++;
      walkTo(h.walkX, () => say(h.look));
    });
    hotspotsEl.appendChild(b);
  }
}
function goScene(scene, line) {
  state.scene = scene;
  state.selected = null;
  objectiveEl.textContent = OBJECTIVES[scene];
  const [x, bottom] = MARA_HOME[scene];
  maraEl.style.bottom = bottom + '%';
  maraEl.style.left = x + '%';
  maraEl.classList.remove('flip', 'walking');
  refresh(); renderInventory();
  if (line) say(line);
}

$('hintBtn').onclick = () => {
  const on = document.body.classList.toggle('show-hotspots');
  $('hintBtn').classList.toggle('active', on);
  say(on ? 'Every usable place, marked in brass. A keeper labels her tools; so do I.' : 'Marks away. The rock and I know each other well enough.');
};
$('soundBtn').onclick = () => {
  soundOn = !soundOn;
  $('soundBtn').textContent = soundOn ? '♪ Sound on' : '♪ Sound off';
  if (soundOn) { bell(); say('Bell, gulls, and weather. That is the whole orchestra out here.'); }
};
function restart() {
  state.inventory = []; state.selected = null; state.flags = {};
  state.clicks = 0; state.startedAt = Date.now(); state.finished = false;
  $('ending').hidden = true;
  goScene('shore', 'One last shift, then the mainland ferry at dawn. I only have to keep the lamp lit through the storm.');
}
$('restartBtn').onclick = restart;
$('playAgainBtn').onclick = restart;
document.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') $('hintBtn').click();
  if (e.key === 'Escape') { state.selected = null; renderInventory(); }
  const n = Number(e.key);
  if (n >= 1 && n <= state.inventory.length) {
    const id = state.inventory[n - 1];
    state.selected = state.selected === id ? null : id;
    renderInventory();
  }
  if (e.key === 'ArrowLeft') walkTo(Math.max(6, parseFloat(maraEl.style.left || '30') - 8));
  if (e.key === 'ArrowRight') walkTo(Math.min(94, parseFloat(maraEl.style.left || '30') + 8));
});

// ---------- Screenshot presets (?shot=shore|cottage|lamp|ending) ----------
// Real game states, reached instantly, so screenshots show the game exactly as played:
// a painted scene, Mara, labelled hotspots, a dialogue line, and two satchel items.
function applyShot(name) {
  document.body.classList.add('show-hotspots');
  $('hintBtn').classList.add('active');
  if (name === 'shore') {
    state.flags = { tookKey: true, tookOil: true };
    state.inventory = ['key', 'oil'];
    goScene('shore');
    maraEl.style.left = '36%';
    say('Key from the rowboat, oil from the tide pool. Now the cottage, before this storm takes my hat as tribute.');
  } else if (name === 'cottage') {
    state.flags = { unlocked: true, tookKey: true, tookOil: true, tookMatches: true, tookWick: true, readLog: true };
    state.inventory = ['matches', 'wick'];
    goScene('cottage');
    maraEl.style.left = '58%';
    say('"Wick, oil, crank, then flame." The logbook has spoken — and Biscuit agrees, in her way.');
  } else if (name === 'lamp') {
    state.flags = { unlocked: true, tookKey: true, tookOil: true, tookMatches: true, tookWick: true, tookCrank: true, wickOn: true, oilFilled: true };
    state.inventory = ['matches', 'crank'];
    goScene('lamp');
    maraEl.style.left = '40%';
    say('Wick fitted and oil poured. Crank her up into the lens next — then, only then, the flame.');
  } else if (name === 'ending') {
    state.flags = { unlocked: true, tookKey: true, tookOil: true, tookMatches: true, tookWick: true, tookCrank: true, wickOn: true, oilFilled: true, crankOn: true, raised: true, lit: true };
    state.inventory = ['key', 'matches'];
    goScene('lamp');
    objectiveEl.textContent = OBJECTIVES.lit;
    maraEl.style.left = '40%';
    say('There she is — Gullrock Light, burning bright, and the Petrel turning safe for home.');
  }
  renderInventory();
}

maraEl.innerHTML = maraSvg();
$('portrait').innerHTML = portraitSvg();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);
else {
  goScene('shore');
  say('One last shift, then the mainland ferry at dawn. I only have to keep the lamp lit through the storm.');
}
