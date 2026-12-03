import { query } from './db'

export const SETTING_KEYS = [
  'site_title_hi',
  'site_title_en',
  'site_description_hi',
  'site_description_en',
  'google_site_verification',
  'bing_site_verification',
  'ga_measurement_id',
  'contact_email',
  'facebook_url',
  'x_url',
  'youtube_url',
  'instagram_url',
] as const

export type SiteSettings = Record<(typeof SETTING_KEYS)[number], string>

export async function readSettings(): Promise<SiteSettings> {
  const rows = await query(`select key, value from site_settings`)
  const out = Object.fromEntries(SETTING_KEYS.map((k) => [k, ''])) as SiteSettings
  for (const r of rows) if (r.key in out) out[r.key as keyof SiteSettings] = r.value
  out.contact_email ||= 'trendkhabar.com@gmail.com'
  out.instagram_url ||= 'https://www.instagram.com/trendkhabarofficial/'
  out.youtube_url ||= 'https://www.youtube.com/@trendkhabarofficial'
  return out
}
