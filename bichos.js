// Os bichos são desenhados em SVG, com olhos e boca que mudam conforme o humor.
// humor: "normal" | "pensa" | "feliz" | "triste"

const C = {
  leite: "#FBF8F3", ceu: "#CFE0EE", azul: "#7FA6C8", tinta: "#2F4A63",
  rosa: "#F4D3D6", cereja: "#B8243A", verde: "#3E5A3A", areia: "#D9C3A0"
};

function olhos(x1, x2, y, r, cor, humor, brilho = C.leite) {
  if (humor === "feliz") {
    return [x1, x2].map(x => `<path d="M${x - r} ${y + 1} Q${x} ${y - r * 1.3} ${x + r} ${y + 1}" stroke="${cor}" stroke-width="${r * 0.7}" fill="none" stroke-linecap="round"/>`).join("");
  }
  if (humor === "triste") {
    return [x1, x2].map((x, i) => `<circle cx="${x}" cy="${y + 1}" r="${r * 0.8}" fill="${cor}"/><path d="M${x - r} ${y - r * 1.1 + (i ? -2 : 2)} L${x + r} ${y - r * 1.1 + (i ? 2 : -2)}" stroke="${cor}" stroke-width="2" stroke-linecap="round"/>`).join("");
  }
  const dy = humor === "pensa" ? -r * 0.45 : 0;
  const dx = humor === "pensa" ? r * 0.35 : 0;
  return [x1, x2].map(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"/><circle cx="${x + dx + r * 0.3}" cy="${y + dy - r * 0.3}" r="${r * 0.38}" fill="${brilho}"/>`).join("");
}

function boca(x, y, w, cor, humor) {
  if (humor === "feliz") return `<path d="M${x - w} ${y - 1} Q${x} ${y + w * 1.3} ${x + w} ${y - 1} Z" fill="${C.cereja}" stroke="${cor}" stroke-width="2" stroke-linejoin="round"/>`;
  if (humor === "triste") return `<path d="M${x - w * 0.8} ${y + 3} Q${x} ${y - w * 0.5} ${x + w * 0.8} ${y + 3}" stroke="${cor}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  if (humor === "pensa") return `<path d="M${x - w * 0.5} ${y + 1} L${x + w * 0.6} ${y}" stroke="${cor}" stroke-width="2.5" stroke-linecap="round"/>`;
  return `<path d="M${x - w} ${y} Q${x} ${y + w * 0.8} ${x + w} ${y}" stroke="${cor}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
}

const bochechas = (x1, x2, y, r = 5) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="${C.rosa}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${C.rosa}"/>`;
const costura = (d, cor = C.leite) => `<path d="${d}" stroke="${cor}" stroke-width="1.3" stroke-dasharray="3.5 3" fill="none"/>`;

// Peças pequenas que os bichos seguram.
function peca(tipo, x, y, s = 1) {
  const p = `fill="${C.leite}" stroke="${C.azul}" stroke-width="2" stroke-linejoin="round"`;
  const g = c => `<g transform="translate(${x} ${y}) scale(${s})">${c}</g>`;
  if (tipo === "peao") return g(`<circle cx="0" cy="-14" r="7" ${p}/><path d="M-6 -7 L6 -7 L8 6 L-8 6 Z" ${p}/><rect x="-11" y="5" width="22" height="6" rx="2" ${p}/>`);
  if (tipo === "cavalo") return g(`<path d="M-8 6 Q-10 -6 -2 -14 Q4 -22 10 -18 Q14 -12 8 -8 L10 6 Z" ${p}/><circle cx="3" cy="-14" r="1.6" fill="${C.tinta}"/><rect x="-11" y="5" width="22" height="6" rx="2" ${p}/>`);
  if (tipo === "bispo") return g(`<ellipse cx="0" cy="-10" rx="7" ry="10" ${p}/><circle cx="0" cy="-22" r="2.5" fill="${C.cereja}"/><path d="M-6 0 L6 0 L8 6 L-8 6 Z" ${p}/><rect x="-11" y="5" width="22" height="6" rx="2" ${p}/>`);
  if (tipo === "torre") return g(`<path d="M-9 -20 L-9 -13 L9 -13 L9 -20 L5 -20 L5 -16 L2 -16 L2 -20 L-2 -20 L-2 -16 L-5 -16 L-5 -20 Z" ${p}/><path d="M-7 -13 L7 -13 L8 6 L-8 6 Z" ${p}/><rect x="-11" y="5" width="22" height="6" rx="2" ${p}/>`);
  if (tipo === "dama") return g(`<path d="M-9 6 L-11 -16 L-5 -8 L0 -20 L5 -8 L11 -16 L9 6 Z" ${p}/><circle cx="0" cy="-22" r="2.5" fill="${C.cereja}"/><rect x="-11" y="5" width="22" height="6" rx="2" ${p}/>`);
  return g(`<path d="M-8 6 L-9 -10 L9 -10 L8 6 Z" ${p}/><path d="M0 -24 L0 -12 M-5 -18 L5 -18" stroke="${C.cereja}" stroke-width="3" stroke-linecap="round"/><rect x="-11" y="5" width="22" height="6" rx="2" ${p}/>`);
}

const DESENHOS = {
  preguica(h) {
    const f = "#B79A78", fc = "#D9C3A0", e = "#5A4330";
    return `
      <path d="M38 34 Q80 18 122 34" stroke="#8A6B4A" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M44 96 Q30 64 46 38" stroke="${f}" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="M116 96 Q130 64 114 38" stroke="${f}" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="M40 38 l-5 -9 M46 36 l0 -10 M52 38 l5 -9 M108 38 l-5 -9 M114 36 l0 -10 M120 38 l5 -9" stroke="${e}" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="80" cy="112" rx="44" ry="40" fill="${f}"/>
      <ellipse cx="80" cy="120" rx="30" ry="29" fill="${fc}"/>
      ${costura("M58 118 Q80 136 102 118", "#B79A78")}
      <ellipse cx="80" cy="76" rx="34" ry="29" fill="${f}"/>
      <ellipse cx="80" cy="80" rx="27" ry="21" fill="#F3EBDD"/>
      <path d="M58 76 Q66 66 74 78 Q66 86 58 76 Z" fill="${e}"/>
      <path d="M102 76 Q94 66 86 78 Q94 86 102 76 Z" fill="${e}"/>
      ${olhos(66, 94, 77, 3.2, "#2A1C12", h)}
      <ellipse cx="80" cy="87" rx="4.5" ry="3.3" fill="#3A2A1E"/>
      ${boca(80, 93, 7, "#3A2A1E", h)}
      ${bochechas(62, 98, 90, 4)}
      <path d="M50 100 Q80 114 110 100 L112 109 Q80 125 48 109 Z" fill="${C.rosa}"/>
      ${costura("M52 104 Q80 118 108 104", C.cereja)}
      <rect x="96" y="108" width="11" height="28" rx="4" fill="${C.rosa}"/>
      ${peca("peao", 60, 134, 1)}
      <ellipse cx="60" cy="128" rx="12" ry="7" fill="${f}"/>`;
  },
  capivara(h) {
    const f = "#A8774A", f2 = "#BE8C5C", e = "#7A5232";
    return `
      <rect x="22" y="78" width="122" height="66" rx="32" fill="${f}"/>
      <rect x="32" y="92" width="102" height="44" rx="22" fill="${f2}"/>
      <rect x="36" y="134" width="18" height="16" rx="6" fill="${e}"/><rect x="112" y="134" width="18" height="16" rx="6" fill="${e}"/>
      <rect x="38" y="46" width="84" height="64" rx="30" fill="${f}"/>
      <rect x="46" y="38" width="17" height="17" rx="7" fill="#8A5F38"/><rect x="97" y="38" width="17" height="17" rx="7" fill="#8A5F38"/>
      <ellipse cx="80" cy="40" rx="33" ry="10" fill="${C.azul}"/>
      ${costura("M52 41 Q80 50 108 41")}
      <circle cx="80" cy="29" r="5" fill="${C.cereja}"/>
      <rect x="54" y="76" width="52" height="32" rx="16" fill="${e}"/>
      ${olhos(62, 98, 66, 4.2, "#2A1C12", h)}
      <ellipse cx="71" cy="86" rx="3.2" ry="2.6" fill="#2A1C12"/><ellipse cx="89" cy="86" rx="3.2" ry="2.6" fill="#2A1C12"/>
      ${boca(80, 97, 6, "#2A1C12", h)}
      ${peca("cavalo", 132, 122, 1)}
      <ellipse cx="126" cy="118" rx="9" ry="7" fill="${f}"/>`;
  },
  tatu(h) {
    const c = "#C9B79A", c2 = "#A8957A", pele = "#E6D6BC";
    return `
      <path d="M26 132 Q26 66 86 62 Q138 64 140 132 Z" fill="${c}"/>
      ${[46, 66, 86, 106, 124].map(x => `<path d="M${x} ${x === 86 ? 62 : 70} Q${x + 2} 100 ${x} 132" stroke="${c2}" stroke-width="5" fill="none"/>`).join("")}
      ${costura("M36 118 Q86 96 132 118", "#F3EBDD")}
      <rect x="40" y="128" width="16" height="16" rx="6" fill="${c2}"/><rect x="112" y="128" width="16" height="16" rx="6" fill="${c2}"/>
      <path d="M140 120 Q154 118 150 100" stroke="${c2}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M52 92 Q30 86 22 70 Q30 54 48 58 Q62 64 64 82 Z" fill="${pele}"/>
      <path d="M44 58 L40 40 L52 54 Z" fill="${c2}"/><path d="M56 62 L58 44 L64 60 Z" fill="${c2}"/>
      ${olhos(36, 50, 70, 3.2, "#2A1C12", h)}
      <ellipse cx="22" cy="72" rx="4" ry="3.2" fill="#5A4330"/>
      ${boca(32, 82, 5, "#5A4330", h)}
      <circle cx="44" cy="80" r="3.5" fill="${C.rosa}"/>
      <path d="M64 70 Q86 82 108 70" stroke="${C.azul}" stroke-width="7" fill="none" stroke-linecap="round"/>
      ${peca("bispo", 86, 126, 0.9)}`;
  },
  tamandua(h) {
    const c = "#8A6B4A", c2 = "#5A4330", cl = "#E6D6BC";
    return `
      <path d="M140 74 Q160 60 150 34 Q136 46 128 72 Z" fill="${c}"/>
      ${costura("M146 40 Q142 56 134 70", cl)}
      <ellipse cx="96" cy="104" rx="46" ry="34" fill="${c}"/>
      <path d="M62 82 L124 126 L132 112 L74 74 Z" fill="${c2}"/>
      <path d="M70 80 L126 118" stroke="${cl}" stroke-width="4"/>
      <rect x="64" y="128" width="16" height="18" rx="6" fill="${c2}"/><rect x="110" y="128" width="16" height="18" rx="6" fill="${c2}"/>
      <path d="M70 92 Q48 88 20 104 Q16 110 22 112 Q46 104 72 108 Z" fill="${cl}"/>
      <ellipse cx="68" cy="82" rx="16" ry="14" fill="${cl}"/>
      <ellipse cx="72" cy="68" rx="5" ry="7" fill="${c}"/>
      ${olhos(62, 76, 82, 3, "#2A1C12", h)}
      <circle cx="19" cy="108" r="3.5" fill="#2A1C12"/>
      ${boca(46, 104, 4, "#2A1C12", h === "feliz" ? "normal" : h)}
      <circle cx="58" cy="92" r="3" fill="${C.rosa}"/>
      <path d="M52 66 Q66 56 84 64 L80 70 Q66 64 56 72 Z" fill="${C.cereja}"/>
      ${peca("torre", 110, 128, 0.95)}`;
  },
  arara(h) {
    const v = "#C8423B", a = "#E8A23A", az = "#2E6FB0";
    return `
      <path d="M88 118 L104 156 L92 158 L80 122 Z" fill="${az}"/>
      <path d="M78 118 L80 156 L68 156 L70 120 Z" fill="${v}"/>
      <ellipse cx="80" cy="96" rx="34" ry="40" fill="${v}"/>
      <path d="M50 88 Q36 110 52 136 Q68 120 66 96 Z" fill="${a}"/>
      <path d="M50 108 Q42 120 52 136 Q60 126 60 112 Z" fill="${az}"/>
      ${costura("M54 96 Q48 112 54 128", C.leite)}
      <path d="M110 88 Q124 110 108 136 Q92 120 94 96 Z" fill="${a}"/>
      <path d="M110 108 Q118 120 108 136 Q100 126 100 112 Z" fill="${az}"/>
      <ellipse cx="80" cy="58" rx="28" ry="26" fill="${v}"/>
      <ellipse cx="70" cy="58" rx="12" ry="14" fill="${C.leite}"/><ellipse cx="96" cy="58" rx="10" ry="13" fill="${C.leite}"/>
      ${[62, 66, 70].map(y => `<path d="M64 ${y} l8 0" stroke="#2A1C12" stroke-width="1" stroke-linecap="round"/>`).join("")}
      ${olhos(72, 96, 54, 3.4, "#2A1C12", h)}
      <path d="M78 64 Q92 60 98 72 Q96 86 84 88 Q86 78 78 74 Z" fill="#2A1C12"/>
      <path d="M78 74 Q84 78 84 88 Q76 84 76 76 Z" fill="#5A4A40"/>
      ${h === "feliz" ? `<path d="M80 80 Q84 84 86 82" stroke="${C.rosa}" stroke-width="3" fill="none"/>` : ""}
      <path d="M56 40 Q70 24 80 34 Q90 24 104 40" stroke="${a}" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${peca("dama", 122, 132, 0.9)}`;
  },
  onca(h) {
    const o = "#E8A23A", cr = "#F6E6C8", m = "#5A3A24";
    return `
      <path d="M36 134 Q12 130 14 104 Q16 88 30 90" stroke="${o}" stroke-width="12" fill="none" stroke-linecap="round"/>
      <circle cx="30" cy="90" r="6" fill="${m}"/>
      <ellipse cx="80" cy="112" rx="44" ry="36" fill="${o}"/>
      <ellipse cx="80" cy="122" rx="26" ry="24" fill="${cr}"/>
      <rect x="52" y="134" width="20" height="16" rx="8" fill="${o}"/><rect x="88" y="134" width="20" height="16" rx="8" fill="${o}"/>
      ${[[46, 104], [116, 98], [112, 124], [50, 128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="none" stroke="${m}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="1.8" fill="${m}"/>`).join("")}
      <circle cx="46" cy="38" r="13" fill="${o}"/><circle cx="114" cy="38" r="13" fill="${o}"/>
      <circle cx="46" cy="38" r="6" fill="${C.rosa}"/><circle cx="114" cy="38" r="6" fill="${C.rosa}"/>
      <ellipse cx="80" cy="60" rx="38" ry="33" fill="${o}"/>
      <ellipse cx="80" cy="74" rx="20" ry="14" fill="${cr}"/>
      ${[[52, 52], [108, 50], [80, 36], [68, 40], [92, 40], [56, 70], [104, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${x === 80 ? 3.5 : 2.6}" fill="${m}"/>`).join("")}
      <ellipse cx="66" cy="60" rx="6" ry="7" fill="#2E3D28"/><ellipse cx="94" cy="60" rx="6" ry="7" fill="#2E3D28"/>
      ${h === "feliz" || h === "triste" ? `<ellipse cx="66" cy="60" rx="7" ry="8" fill="${o}"/><ellipse cx="94" cy="60" rx="7" ry="8" fill="${o}"/>` : ""}
      ${olhos(66, 94, 60, 3.4, "#1E140C", h, "#F6E6C8")}
      <path d="M74 70 L86 70 L80 76 Z" fill="${m}"/>
      ${boca(80, 81, 6, m, h)}
      <path d="M62 90 L80 98 L62 106 Z M98 90 L80 98 L98 106 Z" fill="${C.cereja}"/><circle cx="80" cy="98" r="4.5" fill="${C.cereja}"/>
      ${peca("rei", 132, 134, 0.9)}
      <ellipse cx="126" cy="126" rx="10" ry="8" fill="${o}"/>`;
  },
  jabuti(h) {
    const v = "#3E5A3A", v2 = "#6E8F4A", v3 = "#7DAE3C", pele = "#9BBF6A";
    return `
      <ellipse cx="44" cy="130" rx="13" ry="10" fill="${pele}"/><ellipse cx="100" cy="132" rx="13" ry="10" fill="${pele}"/>
      <path d="M14 122 Q14 62 70 58 Q126 62 126 122 Z" fill="${v}"/>
      <path d="M26 118 Q28 76 70 74 Q112 76 114 118 Z" fill="${v2}"/>
      <path d="M54 78 L86 78 L96 98 L70 114 L44 98 Z" fill="${v3}" stroke="${v}" stroke-width="2"/>
      <path d="M44 98 L30 112 M96 98 L110 112 M54 78 L42 82 M86 78 L98 82 M70 114 L70 122" stroke="${v}" stroke-width="2"/>
      ${costura("M57 83 L83 83 L91 98 L70 110 L49 98 Z")}
      <rect x="14" y="116" width="112" height="12" rx="6" fill="#2E4A2C"/>
      <path d="M124 108 Q144 104 146 80" stroke="${pele}" stroke-width="18" fill="none" stroke-linecap="round"/>
      <ellipse cx="140" cy="64" rx="22" ry="20" fill="${pele}"/>
      <path d="M124 74 Q140 84 156 74" stroke="${v2}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="132" cy="60" r="7.5" fill="${C.leite}" stroke="${C.tinta}" stroke-width="2.2"/>
      <circle cx="150" cy="60" r="7.5" fill="${C.leite}" stroke="${C.tinta}" stroke-width="2.2"/>
      <path d="M139.5 60 L142.5 60" stroke="${C.tinta}" stroke-width="2.2"/>
      ${olhos(133, 151, 61, 2.6, "#1E2A1C", h, C.leite)}
      ${boca(141, 76, 5, "#1E2A1C", h)}
      <path d="M116 44 L164 44 L140 32 Z" fill="${C.tinta}"/><rect x="128" y="44" width="24" height="6" rx="2" fill="${C.tinta}"/>
      <path d="M160 44 L162 58" stroke="${C.cereja}" stroke-width="2.2"/><circle cx="162" cy="60" r="3.5" fill="${C.cereja}"/>
      <path d="M118 104 Q138 116 152 96" stroke="${C.rosa}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M4 104 L36 96 L36 128 L4 136 Z" fill="${C.leite}" stroke="${C.azul}" stroke-width="2"/>
      <path d="M10 108 L30 104 M10 115 L30 111 M10 122 L26 119" stroke="${C.azul}" stroke-width="1.4"/>
      <ellipse cx="38" cy="114" rx="9" ry="8" fill="${pele}"/>`;
  }
};

export function bicho(id, humor = "normal", tamanho = 96) {
  const vb = id === "jabuti" ? "0 20 168 140" : "0 10 160 150";
  return `<svg viewBox="${vb}" width="${tamanho}" height="${tamanho}" role="img" aria-label="${id}">${DESENHOS[id](humor)}</svg>`;
}
