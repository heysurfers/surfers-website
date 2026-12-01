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
   * Words for the line under the hero button: what you need and where things stand (for example the macOS version,
   * the AI plan you bring, beta or price). Empty for now. The line also says which apps are still coming, from
   * `downloads` (see heroLine).
   */
  heroNote: '',
};

/**
 * Download links. While one is empty its buttons say "coming soon" and go nowhere; put the link in and they become
 * real download buttons, with nothing else to change.
 */
export const downloads = {
  mac: '',
  ios: '',
};

/**
 * The line under the hero button: which apps are still coming (from `downloads`), then `site.heroNote`. Empty once both
 * links are set and there are no words.
 */
export function heroLine() {
  const soon = [!downloads.mac && 'Mac', !downloads.ios && 'iPhone'].filter(Boolean);
  return [soon.length ? `Coming soon for ${soon.join(' and ')}.` : '', site.heroNote].filter(Boolean).join(' ');
}
