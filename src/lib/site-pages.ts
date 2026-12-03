export const sitePages = {
  'about-us': { en: 'About Us', hi: 'हमारे बारे में' },
  'privacy-policy': { en: 'Privacy Policy', hi: 'गोपनीयता नीति' },
  'terms-and-conditions': { en: 'Terms & Conditions', hi: 'नियम और शर्तें' },
  'contact-us': { en: 'Contact Us', hi: 'संपर्क करें' },
} as const

export type SitePage = keyof typeof sitePages
