import { prisma } from './prisma'
import { DEFAULT_SETTINGS, DEFAULT_HOURS } from './seed-data'
import { lireTeintes, type Teinte } from './teintes'
import { parseHoursConfig, toMap, hoursRows, type HoursConfigRow, type HoursMap, type HoursRow } from './hours'

export type SettingsMap = Record<string, string>

export async function getSettings(tenant: string): Promise<SettingsMap> {
  const rows = await prisma.setting.findMany({ where: { tenant } })
  const map: SettingsMap = { ...DEFAULT_SETTINGS }
  for (const r of rows) map[r.key] = r.value
  return map
}

export type Site = {
  name: string
  tagline: string
  city: string
  phone: string
  tel: string
  email: string
  address: string
  maps: string
  instagram: string
  instagramHandle: string
  since: string
  hero: { title: string; accent: string; text: string }
  teintes: Teinte[]
  offer: { on: boolean; text: string }
  giftAmounts: number[]
  fidelity: { on: boolean; title: string; text: string }
  access: { train: string; parking: string }
  footerText: string
  newsletterTitle: string
  hoursConfig: HoursConfigRow[]
  hours: HoursMap
  hoursRows: HoursRow[]
}

const telHref = (phone: string) => 'tel:+33' + phone.replace(/\D/g, '').replace(/^0/, '')

export function toSite(s: SettingsMap): Site {
  const hoursConfig = parseHoursConfig(s.hours, DEFAULT_HOURS)
  return {
    name: s.name,
    tagline: s.tagline,
    city: s.city,
    phone: s.phone,
    tel: telHref(s.phone),
    email: s.email,
    address: s.address,
    maps: s.maps,
    instagram: s.instagram || '#',
    instagramHandle: s.instagram_handle,
    since: s.since,
    hero: { title: s.hero_title, accent: s.hero_accent, text: s.hero_text },
    teintes: lireTeintes(s.teintes, DEFAULT_SETTINGS.teintes),
    offer: { on: s.offer_on !== 'false', text: s.offer_text },
    giftAmounts: s.gift_amounts.split(',').map((n) => Number(n.trim())).filter((n) => n > 0),
    fidelity: { on: s.fidelity_on !== 'false', title: s.fidelity_title, text: s.fidelity_text },
    access: { train: s.access_train, parking: s.access_parking },
    footerText: s.footer_text,
    newsletterTitle: s.newsletter_title,
    hoursConfig,
    hours: toMap(hoursConfig),
    hoursRows: hoursRows(hoursConfig),
  }
}
