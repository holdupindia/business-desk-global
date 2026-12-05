import prisma from './prisma';
import { cache } from 'react';

export interface SiteConfig {
  publicationName: string;
  tagline: string;
  defaultEdition: string;
  contactEmail: string;
  primaryColor: string;
  accentColor: string;
  logoText: string;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  publicationName: 'Business Desk Global',
  tagline: 'Global Business News, Markets & Insights',
  defaultEdition: 'Global Edition',
  contactEmail: 'contact@businessdesk.global',
  primaryColor: '#800974', // Signature Purple / Magenta accent
  accentColor: '#0f172a',
  logoText: 'Business Desk Global',
};

export const getSiteSettings = cache(async function getSiteSettings(): Promise<SiteConfig> {
  try {
    const settings = await prisma.siteSetting.findMany();
    const map = new Map(settings.map(s => [s.key, s.value]));

    return {
      publicationName: map.get('publicationName') || DEFAULT_SITE_CONFIG.publicationName,
      tagline: map.get('tagline') || DEFAULT_SITE_CONFIG.tagline,
      defaultEdition: map.get('defaultEdition') || DEFAULT_SITE_CONFIG.defaultEdition,
      contactEmail: map.get('contactEmail') || DEFAULT_SITE_CONFIG.contactEmail,
      primaryColor: map.get('primaryColor') || DEFAULT_SITE_CONFIG.primaryColor,
      accentColor: map.get('accentColor') || DEFAULT_SITE_CONFIG.accentColor,
      logoText: map.get('logoText') || DEFAULT_SITE_CONFIG.logoText,
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
});
