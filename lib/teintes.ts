/**
 * Le nuancier : à partir de la seule couleur du vernis (réglable dans l'espace propriétaire),
 * on calcule celles de toute la page. Tout passe par OKLCH pour que le texte reste lisible
 * quelle que soit la teinte choisie.
 */
export type Teinte = {
  nom: string
  /** vernis */ v: string
  /** texte posé sur le vernis */ t: string
  /** fond « bain » */ f: string
  /** fond très clair */ c: string
  /** encre */ e: string
  /** ombre dans le bain */ o: string
}

type Lch = [number, number, number]
const lin = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
const gam = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)
const rgbOf = (hex: string) => [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255))

function toLch(hex: string): Lch {
  const [r, g, b] = rgbOf(hex)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)]
}

function toHex([L, C0, h]: Lch): string {
  // on désature jusqu'à rentrer dans ce qu'un écran sait afficher
  for (let C = C0; ; C -= 0.004) {
    const a = Math.max(C, 0) * Math.cos(h)
    const b = Math.max(C, 0) * Math.sin(h)
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
    const c = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    if (C <= 0 || c.every((x) => x > -0.0008 && x < 1.0008)) return '#' + c.map((x) => Math.round(Math.min(1, Math.max(0, gam(Math.min(1, Math.max(0, x))))) * 255).toString(16).padStart(2, '0')).join('')
  }
}

const lum = (hex: string) => { const [r, g, b] = rgbOf(hex); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const contraste = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

export function deriver(nom: string, hex: string): Teinte {
  const [L, C, h] = toLch(hex)
  const pale = L > 0.8 && C < 0.07
  const f = toHex(pale ? [0.8, Math.min(C * 1.6, 0.06), h] : [L > 0.75 ? 0.91 : 0.86, Math.min(C * 0.72, 0.092), h])
  const c = toHex([0.968, Math.min(C * 0.2, 0.017), h])
  const e = toHex([0.235, Math.min(C * 0.45, 0.062), h])
  const o = toHex([Math.min(L * 0.72, 0.5), Math.min(C * 0.95, 0.15), h])
  const blanc = '#ffffff'
  return { nom, v: hex.toLowerCase(), f, c, e, o, t: contraste(blanc, hex) >= 4.5 || contraste(blanc, hex) > contraste(e, hex) ? blanc : e }
}

/** Une ligne par teinte : « Grenadine | #D7263D » (la barre est facultative). Les lignes illisibles sont ignorées. */
export function lireTeintes(lignes: string, secours: string): Teinte[] {
  const lire = (s: string) =>
    s.split('\n').map((l) => l.match(/^(.*?)[\s|:·-]*(#[0-9a-f]{6})\s*$/i)).filter((m): m is RegExpMatchArray => !!m && !!m[1].trim()).map((m) => deriver(m[1].trim(), m[2]))
  const t = lire(lignes)
  return t.length ? t : lire(secours)
}
