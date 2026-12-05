import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Business Desk Global',
    short_name: 'Business Desk',
    description: 'Global business, markets, economy, and technology news.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#800974',
    icons: [
      {
        src: '/b-icon.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
