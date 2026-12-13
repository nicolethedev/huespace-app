/**
 * Creator & Support Configuration
 * -------------------------------------------------------------------------
 * Edit this file anytime to update your personal note and support links.
 * Any link with `url: ''` will be shown as a subtle placeholder until you
 * add your real URL, or you can remove items you don't need.
 */

export interface CreatorLink {
  id: string;
  label: string;
  description: string;
  url: string;
  kind: 'support' | 'website' | 'social';
}

export const CREATOR_CONFIG = {
  name: 'Nicole',
  tagline: 'Made slowly as a passion project for overwhelmed days.',
  note:
    'huespace.app is free, ad-free, and built without accounts or tracking. If it gave you a quiet minute today and you would like to support its hosting and future app development, thank you so much.',
  links: [
    {
      id: 'kofi',
      label: 'Buy me a coffee',
      description: 'Support hosting & future mobile app development',
      url: '', // e.g. 'https://ko-fi.com/yourhandle'
      kind: 'support',
    },
    {
      id: 'website',
      label: 'Creator website',
      description: 'See other quiet projects & updates',
      url: '', // e.g. 'https://yourdomain.com'
      kind: 'website',
    },
    {
      id: 'social',
      label: 'Say hello',
      description: 'Share a palette or send a kind note',
      url: '', // e.g. 'https://instagram.com/yourhandle'
      kind: 'social',
    },
  ] satisfies CreatorLink[],
};
