// All art is drawn in code: layered SVG silhouettes per foe shape, plus the
// astronomer hero. Hue comes from the enemy data so each foe reads distinct.
export function foeArt(shape, hue, size = 150) {
  const body = `hsl(${hue} 55% 32%)`;
  const dark = `hsl(${hue} 60% 18%)`;
  const glow = `hsl(${hue} 95% 72%)`;
  const eye = `<circle cx="50" cy="46" r="4.5" fill="${glow}"/><circle cx="66" cy="46" r="4.5" fill="${glow}"/>`;
  const shapes = {
    moth: `<ellipse cx="26" cy="42" rx="26" ry="15" fill="${body}" transform="rotate(-28 26 42)"/><ellipse cx="90" cy="42" rx="26" ry="15" fill="${body}" transform="rotate(28 90 42)"/><ellipse cx="58" cy="58" rx="15" ry="27" fill="${dark}"/><path d="M50 34 Q38 14 26 12 M66 34 Q78 14 90 12" stroke="${glow}" stroke-width="3" fill="none"/><circle cx="58" cy="40" r="12" fill="${body}"/>${eye.replaceAll('50', '52').replaceAll('66', '64')}`,
    imp: `<path d="M58 18 L78 52 L70 92 L46 92 L38 52 Z" fill="${body}"/><path d="M42 30 L26 10 L50 22 M74 30 L90 10 L66 22" fill="${dark}"/><circle cx="58" cy="44" r="15" fill="${dark}"/>${eye}<path d="M48 58 Q58 66 68 58" stroke="${glow}" stroke-width="3" fill="none"/>`,
    golem: `<rect x="34" y="34" width="48" height="56" rx="10" fill="${body}"/><rect x="42" y="14" width="32" height="26" rx="7" fill="${dark}"/><circle cx="58" cy="62" r="13" fill="none" stroke="${glow}" stroke-width="4"/><path d="M58 49 V75 M45 62 H71" stroke="${glow}" stroke-width="3"/>${eye}<rect x="14" y="42" width="16" height="42" rx="8" fill="${dark}"/><rect x="86" y="42" width="16" height="42" rx="8" fill="${dark}"/>`,
    wraith: `<path d="M58 10 Q88 26 84 62 L76 98 L64 84 L54 100 L44 84 L32 98 L32 58 Q30 24 58 10Z" fill="${body}" opacity="0.92"/><ellipse cx="58" cy="42" rx="17" ry="20" fill="${dark}"/>${eye}<ellipse cx="58" cy="60" rx="5" ry="9" fill="${glow}"/>`,
    beetle: `<ellipse cx="58" cy="60" rx="34" ry="30" fill="${body}"/><path d="M58 30 V90 M30 48 Q58 62 86 48" stroke="${dark}" stroke-width="4" fill="none"/><circle cx="58" cy="34" r="13" fill="${dark}"/>${eye}<path d="M28 78 L10 94 M88 78 L106 94 M26 58 L6 58 M90 58 L110 58" stroke="${dark}" stroke-width="5"/>`,
    cultist: `<path d="M58 12 L84 96 L32 96 Z" fill="${body}"/><path d="M58 12 Q82 34 74 58 Q58 48 42 58 Q34 34 58 12Z" fill="${dark}"/><circle cx="58" cy="44" r="13" fill="hsl(35 45% 72%)"/>${eye}<circle cx="58" cy="76" r="9" fill="none" stroke="${glow}" stroke-width="3"/>`,
    hound: `<ellipse cx="56" cy="62" rx="36" ry="19" fill="${body}"/><circle cx="92" cy="46" r="16" fill="${dark}"/><path d="M84 34 L76 14 L94 28 M98 34 L104 14 L106 32" fill="${body}"/><path d="M22 56 Q2 40 8 22" stroke="${glow}" stroke-width="5" fill="none"/><rect x="34" y="76" width="9" height="22" fill="${dark}"/><rect x="72" y="76" width="9" height="22" fill="${dark}"/><circle cx="96" cy="44" r="4" fill="${glow}"/>`,
    gargoyle: `<path d="M20 20 Q48 34 52 58 L30 66 Q14 44 20 20Z M96 20 Q68 34 64 58 L86 66 Q102 44 96 20Z" fill="${dark}"/><ellipse cx="58" cy="64" rx="24" ry="30" fill="${body}"/><circle cx="58" cy="36" r="16" fill="${body}"/><path d="M46 26 L40 10 L54 20 M70 26 L76 10 L62 20" fill="${dark}"/>${eye}<path d="M48 50 L53 58 L58 50 L63 58 L68 50" stroke="${glow}" stroke-width="3" fill="none"/>`,
    jelly: `<path d="M24 58 Q24 16 58 16 Q92 16 92 58 Q76 48 66 58 Q58 48 50 58 Q40 48 24 58Z" fill="${body}" opacity="0.9"/><path d="M34 58 Q28 82 38 98 M52 58 Q48 84 56 100 M70 58 Q76 82 66 98 M84 58 Q90 80 82 94" stroke="${glow}" stroke-width="4" fill="none"/>${eye}`,
    wyvern: `<path d="M14 14 Q50 26 58 52 L34 58 Q12 40 14 14Z M102 14 Q66 26 58 52 L82 58 Q104 40 102 14Z" fill="${body}"/><ellipse cx="58" cy="66" rx="19" ry="28" fill="${dark}"/><path d="M58 40 L74 22 L86 30 L70 46Z" fill="${body}"/><circle cx="76" cy="30" r="4" fill="${glow}"/><path d="M58 92 Q66 106 82 104" stroke="${glow}" stroke-width="4" fill="none"/>`,
  };
  const inner = shapes[shape] || shapes.moth;
  return `<svg viewBox="0 0 116 112" width="${size}" height="${Math.round(size * 0.97)}" aria-hidden="true"><ellipse cx="58" cy="104" rx="38" ry="6" fill="rgba(0,0,0,.45)"/>${inner}</svg>`;
}

export function heroArt(size = 170) {
  return `<svg viewBox="0 0 140 170" width="${size}" height="${Math.round(size * 1.21)}" aria-hidden="true">
  <ellipse cx="70" cy="160" rx="44" ry="7" fill="rgba(0,0,0,.5)"/>
  <path d="M70 34 L102 158 L38 158 Z" fill="#274b73"/>
  <path d="M70 34 L88 158 L52 158 Z" fill="#35659c"/>
  <path d="M44 96 Q70 108 96 96 L100 116 Q70 128 40 116Z" fill="#c99a3c"/>
  <circle cx="70" cy="30" r="17" fill="#e8b98a"/>
  <path d="M40 26 Q70 -6 104 22 L112 30 Q70 14 30 32Z" fill="#1d3557"/>
  <circle cx="104" cy="20" r="6" fill="#ffd873"/>
  <path d="M96 78 L132 40" stroke="#c99a3c" stroke-width="7" stroke-linecap="round"/>
  <circle cx="134" cy="36" r="11" fill="none" stroke="#ffd873" stroke-width="5"/>
  <circle cx="134" cy="36" r="4" fill="#fff3c4"/>
  <path d="M46 74 Q28 92 34 112" stroke="#274b73" stroke-width="13" fill="none" stroke-linecap="round"/>
  <circle cx="58" cy="86" r="3" fill="#ffd873"/><circle cx="80" cy="122" r="3" fill="#ffd873"/><circle cx="64" cy="140" r="2.5" fill="#ffd873"/>
  </svg>`;
}
