/**
 * Boneco padrão: aparece no lugar de todo NPC sem arte.
 *
 * Fica em código, e não em `public/`, para não depender de download: ele entra
 * justamente quando um arquivo falhou, inclusive offline. Para trocar por uma
 * arte sua, aponte as constantes para `npcPath(...)`.
 */
const DOLL_BODY = `
<defs>
<linearGradient id="w" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#f0d9b0"/><stop offset=".55" stop-color="#d3ae78"/><stop offset="1" stop-color="#96703f"/>
</linearGradient>
</defs>
<g stroke="#3a2917" stroke-width="3" stroke-linejoin="round" fill="url(#w)">
<path d="M80 176l-5 52h20l5-50z"/><path d="M120 176l5 52h-20l-5-50z"/>
<path d="M74 228h22v14H64q0-12 10-14z"/><path d="M126 228h-22v14h32q0-12-10-14z"/>
<path d="M66 104q-14 4-18 24l-6 34q8 6 15 2l13-36z"/><path d="M134 104q14 4 18 24l6 34q-8 6-15 2l-13-36z"/>
<circle cx="49" cy="170" r="10"/><circle cx="151" cy="170" r="10"/>
<path d="M66 102q34-14 68 0l-6 48H72z"/><path d="M72 150h56l4 30q-32 12-64 0z"/>
<circle cx="66" cy="110" r="10"/><circle cx="134" cy="110" r="10"/>
<path d="M90 82h20v16H90z"/><ellipse cx="100" cy="52" rx="32" ry="36"/>
</g>
<g stroke="#7a5a33" stroke-width="2" fill="none" opacity=".7">
<path d="M100 98v50M72 150q28 8 56 0M69 52q31 12 62 0"/>
</g>
<text x="100" y="68" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="42" fill="#3a2917">?</text>`;

function dollImage(viewBox: string): string {
  const [, , width, height] = viewBox.split(" ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}">${DOLL_BODY}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg.replace(/\n/g, ""))}`;
}

/** Corpo inteiro, com os pés na base da imagem como nos sprites. */
export const DEFAULT_NPC_DOLL = dollImage("0 0 200 246");

/** Só a cabeça e os ombros, para retrato de HUD, carta e replay. */
export const DEFAULT_NPC_DOLL_FACE = dollImage("40 4 120 120");
