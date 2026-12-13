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
  kind: 'support' | 'website' | 'contact';
}

export const CREATOR_CONFIG = {
  name: 'Nicole',
  tagline: 'Made as a passion project for overwhelming days.',
  note:
    'huespace.app is ad-free and built without accounts or tracking. If it gave you a quiet minute today and you would like to support its hosting and future app development, please check out the links below. Thank you!',
  links: [
    {
      id: 'kofi',
      label: 'Buy me an iced coffee',
      description: 'Support hosting & future mobile app development',
      url: 'https://buymeacoffee.com/nicolethedev',
      kind: 'support',
    },
    {
      id: 'website',
      label: 'Creator website',
      description: 'See other projects & updates',
      url: 'https://nicolelogan.dev/',
      kind: 'website',
    },
    {
      id: 'contact',
      label: 'Say hello!',
      description: 'I would love to hear from you',
      url: 'mailto:hello@nicolelogan.dev',
      kind: 'contact',
    },
  ] satisfies CreatorLink[],
};
