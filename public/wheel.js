// The big wheel. Everyone in the room sees the same spin, because the server picks the winner.
const COLS = [['#a3202f', '#fff'], ['#f4e4c1', '#2b1210'], ['#0e5c5e', '#fff'], ['#dba94a', '#2b1210']];
export const SPIN_MS = 5500;
export function wheelSvg(names, esc) {
  const n = names.length, step = 360 / n, pt = (r, a) => { const t = (a - 90) * Math.PI / 180; return `${(150 + r * Math.cos(t)).toFixed(2)} ${(150 + r * Math.sin(t)).toFixed(2)}`; };
  const size = n > 12 ? 11 : n > 8 ? 13 : 15;
  return names.map((name, i) => {
    const [bg, fg] = COLS[i === n - 1 && n % 4 === 1 ? 2 : i % 4], short = [...name].length > 13 ? [...name].slice(0, 12).join('') + '…' : name;
    return `<path d="M150 150L${pt(130, i * step)}A130 130 0 0 1 ${pt(130, (i + 1) * step)}z" fill="${bg}" stroke="#2b1210" stroke-width="1.5"/><text transform="rotate(${(i + .5) * step - 90} 150 150)" x="272" y="${150 + size / 3}" text-anchor="end" font-size="${size}" fill="${fg}">${esc(short)}</text>`;
  }).join('');
}
export const wheelFrame = `<svg class="wheel" viewBox="0 0 300 318" role="img" aria-label="Spinning wheel"><g transform="translate(0 16)"><circle cx="150" cy="150" r="146" fill="#4a0c18" stroke="#dba94a" stroke-width="4"/><g id="spin"></g>${[...Array(24)].map((_, i) => { const a = i * Math.PI / 12; return `<circle class="bulb" cx="${(150 + 138 * Math.cos(a)).toFixed(1)}" cy="${(150 + 138 * Math.sin(a)).toFixed(1)}" r="4" fill="#fff0bd"/>`; }).join('')}<circle cx="150" cy="150" r="27" fill="#dba94a" stroke="#2b1210" stroke-width="3"/><path d="M131 150q19-17 38 0-19 17-38 0z" fill="#fffaf0" stroke="#2b1210" stroke-width="2"/><circle cx="150" cy="150" r="7" fill="#0e5c5e" stroke="#2b1210" stroke-width="2"/></g><path d="M134 2h32l-16 40z" fill="#fffaf0" stroke="#2b1210" stroke-width="3" stroke-linejoin="round"/></svg>`;
// Angle that puts slice `win` under the pointer, at least six turns on from where it is now.
export const target = (from, win, n, r) => { const step = 360 / n, land = -(win + .5 + (r - .5) * .7) * step; return from + 2160 + (((land - from) % 360) + 360) % 360; };
export const ease = t => 1 - (1 - t) ** 4;
