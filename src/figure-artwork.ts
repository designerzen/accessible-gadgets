function svgUri(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;
}

/** Light-mode acoustic frequency & contrast telemetry diagram (16:9). */
export const FIGURE_TELEMETRY_LIGHT = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img">
  <rect width="800" height="450" fill="#f7f7f5"/>
  <g stroke="#d4d4cf" stroke-width="1">
    <line x1="80" y1="70" x2="740" y2="70"/>
    <line x1="80" y1="145" x2="740" y2="145"/>
    <line x1="80" y1="220" x2="740" y2="220"/>
    <line x1="80" y1="295" x2="740" y2="295"/>
    <line x1="80" y1="370" x2="740" y2="370"/>
    <line x1="80" y1="70" x2="80" y2="370"/>
    <line x1="245" y1="70" x2="245" y2="370"/>
    <line x1="410" y1="70" x2="410" y2="370"/>
    <line x1="575" y1="70" x2="575" y2="370"/>
    <line x1="740" y1="70" x2="740" y2="370"/>
  </g>
  <rect x="80" y="70" width="660" height="75" fill="#181818" fill-opacity="0.06"/>
  <path d="M80 330 C160 322, 210 278, 280 236 C350 194, 420 156, 505 130 C590 104, 660 95, 740 86" fill="none" stroke="#141414" stroke-width="4" stroke-linecap="round"/>
  <path d="M80 350 C175 344, 245 316, 330 282 C415 248, 520 218, 610 198 C670 185, 705 178, 740 174" fill="none" stroke="#1b4d9b" stroke-width="3" stroke-dasharray="9 6" stroke-linecap="round"/>
  <g fill="#141414">
    <circle cx="80" cy="330" r="6"/>
    <circle cx="280" cy="236" r="6"/>
    <circle cx="505" cy="130" r="6"/>
    <circle cx="740" cy="86" r="7"/>
  </g>
  <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" fill="#2b2b2b">
    <text x="80" y="48" font-weight="700" letter-spacing="1.4">ACOUSTIC PITCH &amp; CONTRAST CURVE · LIGHT</text>
    <text x="580" y="48" fill="#1b4d9b" font-weight="600">AAA &gt;= 7:1 ZONE</text>
    <text x="80" y="402">220 Hz</text>
    <text x="232" y="402">385 Hz</text>
    <text x="396" y="402">550 Hz</text>
    <text x="560" y="402">715 Hz</text>
    <text x="692" y="402">880 Hz</text>
    <text x="28" y="75">100%</text>
    <text x="36" y="225">50%</text>
    <text x="44" y="375">0%</text>
  </g>
</svg>
`);

/** Dark-mode acoustic frequency & contrast telemetry diagram (16:9). */
export const FIGURE_TELEMETRY_DARK = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img">
  <rect width="800" height="450" fill="#16181c"/>
  <g stroke="#323741" stroke-width="1">
    <line x1="80" y1="70" x2="740" y2="70"/>
    <line x1="80" y1="145" x2="740" y2="145"/>
    <line x1="80" y1="220" x2="740" y2="220"/>
    <line x1="80" y1="295" x2="740" y2="295"/>
    <line x1="80" y1="370" x2="740" y2="370"/>
    <line x1="80" y1="70" x2="80" y2="370"/>
    <line x1="245" y1="70" x2="245" y2="370"/>
    <line x1="410" y1="70" x2="410" y2="370"/>
    <line x1="575" y1="70" x2="575" y2="370"/>
    <line x1="740" y1="70" x2="740" y2="370"/>
  </g>
  <rect x="80" y="70" width="660" height="75" fill="#9bc5ff" fill-opacity="0.1"/>
  <path d="M80 330 C160 322, 210 278, 280 236 C350 194, 420 156, 505 130 C590 104, 660 95, 740 86" fill="none" stroke="#f5f7fa" stroke-width="4" stroke-linecap="round"/>
  <path d="M80 350 C175 344, 245 316, 330 282 C415 248, 520 218, 610 198 C670 185, 705 178, 740 174" fill="none" stroke="#9bc5ff" stroke-width="3" stroke-dasharray="9 6" stroke-linecap="round"/>
  <g fill="#f5f7fa">
    <circle cx="80" cy="330" r="6"/>
    <circle cx="280" cy="236" r="6"/>
    <circle cx="505" cy="130" r="6"/>
    <circle cx="740" cy="86" r="7"/>
  </g>
  <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" fill="#d8dde6">
    <text x="80" y="48" font-weight="700" letter-spacing="1.4">ACOUSTIC PITCH &amp; CONTRAST CURVE · DARK</text>
    <text x="580" y="48" fill="#9bc5ff" font-weight="600">AAA &gt;= 7:1 ZONE</text>
    <text x="80" y="402">220 Hz</text>
    <text x="232" y="402">385 Hz</text>
    <text x="396" y="402">550 Hz</text>
    <text x="560" y="402">715 Hz</text>
    <text x="692" y="402">880 Hz</text>
    <text x="28" y="75">100%</text>
    <text x="36" y="225">50%</text>
    <text x="44" y="375">0%</text>
  </g>
</svg>
`);

/** Tactile 44px target geometry blueprint illustration (4:3). */
export const FIGURE_TARGET_GRID_LIGHT = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" role="img">
  <rect width="640" height="480" fill="#f5f6f8"/>
  <g stroke="#cdd3dc" stroke-width="1">
    <rect x="48" y="76" width="544" height="332" fill="#ffffff" stroke="#8b95a5" stroke-width="1.5"/>
    <line x1="48" y1="186" x2="592" y2="186" stroke-dasharray="6 6"/>
    <line x1="48" y1="298" x2="592" y2="298" stroke-dasharray="6 6"/>
    <line x1="229" y1="76" x2="229" y2="408" stroke-dasharray="6 6"/>
    <line x1="411" y1="76" x2="411" y2="408" stroke-dasharray="6 6"/>
  </g>
  <rect x="92" y="122" width="96" height="96" rx="4" fill="#181818"/>
  <rect x="272" y="122" width="96" height="96" rx="4" fill="none" stroke="#181818" stroke-width="3"/>
  <circle cx="320" cy="170" r="24" fill="#181818"/>
  <rect x="452" y="122" width="96" height="96" rx="48" fill="#1b4d9b"/>
  <path d="M484 170 h32 M500 154 v32" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
  <path d="M92 272 h456" stroke="#181818" stroke-width="2"/>
  <rect x="92" y="260" width="210" height="24" rx="2" fill="#181818"/>
  <rect x="92" y="330" width="160" height="44" rx="2" fill="none" stroke="#181818" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="272" y="330" width="276" height="44" rx="2" fill="#181818"/>
  <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" fill="#222222">
    <text x="48" y="48" font-weight="700" letter-spacing="1.2">WCAG 2.5.5 TARGET GEOMETRY · 44×44 PX MIN</text>
    <text x="116" y="175" fill="#ffffff" font-weight="700">44px</text>
    <text x="118" y="357" font-weight="600">ARIA-DISABLED</text>
    <text x="334" y="357" fill="#ffffff" font-weight="600">PRIMARY ACTION</text>
    <text x="48" y="440">Logical inline-start → inline-end spacing · RTL mirror safe</text>
  </g>
</svg>
`);

export const FIGURE_TARGET_GRID_DARK = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" role="img">
  <rect width="640" height="480" fill="#15181d"/>
  <g stroke="#343b46" stroke-width="1">
    <rect x="48" y="76" width="544" height="332" fill="#1d222a" stroke="#6d788a" stroke-width="1.5"/>
    <line x1="48" y1="186" x2="592" y2="186" stroke-dasharray="6 6"/>
    <line x1="48" y1="298" x2="592" y2="298" stroke-dasharray="6 6"/>
    <line x1="229" y1="76" x2="229" y2="408" stroke-dasharray="6 6"/>
    <line x1="411" y1="76" x2="411" y2="408" stroke-dasharray="6 6"/>
  </g>
  <rect x="92" y="122" width="96" height="96" rx="4" fill="#eef2f8"/>
  <rect x="272" y="122" width="96" height="96" rx="4" fill="none" stroke="#eef2f8" stroke-width="3"/>
  <circle cx="320" cy="170" r="24" fill="#eef2f8"/>
  <rect x="452" y="122" width="96" height="96" rx="48" fill="#8cc0ff"/>
  <path d="M484 170 h32 M500 154 v32" stroke="#101824" stroke-width="4" stroke-linecap="round"/>
  <path d="M92 272 h456" stroke="#eef2f8" stroke-width="2"/>
  <rect x="92" y="260" width="210" height="24" rx="2" fill="#eef2f8"/>
  <rect x="92" y="330" width="160" height="44" rx="2" fill="none" stroke="#b9c3d4" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="272" y="330" width="276" height="44" rx="2" fill="#eef2f8"/>
  <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" fill="#dce2ec">
    <text x="48" y="48" font-weight="700" letter-spacing="1.2">WCAG 2.5.5 TARGET GEOMETRY · 44×44 PX MIN</text>
    <text x="116" y="175" fill="#15181d" font-weight="700">44px</text>
    <text x="118" y="357" font-weight="600">ARIA-DISABLED</text>
    <text x="334" y="357" fill="#15181d" font-weight="600">PRIMARY ACTION</text>
    <text x="48" y="440">Logical inline-start → inline-end spacing · RTL mirror safe</text>
  </g>
</svg>
`);

/** OKLCH perceptual lightness & contrast band diagram (16:9). */
export const FIGURE_OKLCH_BANDS = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img">
  <rect width="800" height="450" fill="#14161a"/>
  <g>
    <rect x="40" y="90" width="120" height="260" fill="#0f1115"/>
    <rect x="160" y="90" width="120" height="260" fill="#212630"/>
    <rect x="280" y="90" width="120" height="260" fill="#3a4559"/>
    <rect x="400" y="90" width="120" height="260" fill="#687a99"/>
    <rect x="520" y="90" width="120" height="260" fill="#a7bbd9"/>
    <rect x="640" y="90" width="120" height="260" fill="#eaf1fa"/>
  </g>
  <rect x="40" y="90" width="720" height="260" fill="none" stroke="#6f7a8c" stroke-width="1.5"/>
  <g font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" font-weight="700">
    <text x="40" y="56" fill="#eef2f8" letter-spacing="1.4">OKLCH PERCEPTUAL LIGHTNESS SCALE · L 10% → 96%</text>
    <text x="72" y="226" fill="#ffffff">L 14%</text>
    <text x="192" y="226" fill="#ffffff">L 25%</text>
    <text x="312" y="226" fill="#ffffff">L 40%</text>
    <text x="432" y="226" fill="#0f1115">L 58%</text>
    <text x="552" y="226" fill="#0f1115">L 78%</text>
    <text x="672" y="226" fill="#0f1115">L 95%</text>
    <text x="40" y="396" fill="#c7d0de" font-weight="500">Uniform perceptual contrast across Monochrome, Ocean, Forest, Paper &amp; High Contrast</text>
  </g>
</svg>
`);

/** Minimal decorative geometric motif (for decorative="true" showcase). */
export const FIGURE_DECORATIVE_PATTERN = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" role="presentation">
  <rect width="600" height="240" fill="#eceef2"/>
  <g fill="none" stroke="#535c6b" stroke-width="1.5">
    <circle cx="120" cy="120" r="88"/>
    <circle cx="240" cy="120" r="88"/>
    <circle cx="360" cy="120" r="88"/>
    <circle cx="480" cy="120" r="88"/>
    <line x1="0" y1="120" x2="600" y2="120"/>
  </g>
</svg>
`);
