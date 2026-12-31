/** Site-wide settings. */
export const site = {
  name: 'Surfers',
  title: 'Surfers: work, personal, all in one',
  description:
    'Your crew of AI agents, on your own computer. Each has its own job and its own AI, and they use your browser, your files and your code to get it done. Free and open source, for Mac and Windows.',
  /**
   * Public address, used for the canonical link and absolute links in share cards. NEXT_PUBLIC_SITE_URL wins, then
   * Vercel's production address, then the product's own domain (the one the Mac app's install command uses).
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://heysurfers.com'),
};

/** The app's repo on GitHub. */
export const REPO_NAME = 'lucassimzq/surfers';
const REPO = `https://github.com/${REPO_NAME}`;

export const links = {
  source: REPO,
  releases: `${REPO}/releases`,
};

/**
 * Where each app comes from. Every release carries its installers under names that never change, so these links stay
 * right for every version. An empty link shows as "Coming soon", plain text; put the link in and it becomes a button.
 */
export const downloads = {
  mac: `${REPO}/releases/latest/download/Surfers-mac.dmg`,
  windows: `${REPO}/releases/latest/download/Surfers-windows-setup.exe`,
  iphone: '',
};
