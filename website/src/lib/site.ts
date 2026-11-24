/** Site-wide settings. */
export const site = {
  name: 'Surfers',
  title: 'Surfers: one chat, many tasks at once',
  description:
    'Surfers is a Mac and iPhone app. Say what you need in one chat and your bot starts a task for each job.',
  /** Public address, used for absolute links in share cards. Set NEXT_PUBLIC_SITE_URL when deploying. */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'http://localhost:3000'),
};

/** Download links. While one is empty, its buttons scroll to the bottom of the page. */
export const downloads = {
  mac: '',
  ios: '',
};

export const downloadHref = (kind: keyof typeof downloads) => downloads[kind] || '#get';
