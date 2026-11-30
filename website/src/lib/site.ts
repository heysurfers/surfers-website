/** Site-wide settings. */
export const site = {
  name: 'Surfers',
  title: 'Surfers: one chat, many tasks at once',
  description:
    'Surfers is a Mac and iPhone app. Say what you need in one chat and your crew member starts a task for each job.',
  /**
   * Public address, used for the canonical link and absolute links in share cards. NEXT_PUBLIC_SITE_URL wins, then
   * Vercel's production address, then the product's own domain (the one the Mac app's install command uses).
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://heysurfers.com'),
  /**
   * One short line under the hero button: what you need and where things stand (for example the macOS version, the
   * AI plan you bring, beta or price). Shows nothing while empty. While the Mac download link is empty and this is
   * set, the hero shows this line in place of a "coming soon" button, so it is said once.
   */
  heroNote: 'Coming soon for Mac and iPhone.',
};

/**
 * Download links. While one is empty its buttons say "coming soon" and go nowhere; put the link in and they become
 * real download buttons, with nothing else to change.
 */
export const downloads = {
  mac: '',
  ios: '',
};
