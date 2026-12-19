// Single source of truth for every destination in the site.
// status: 'live'  -> the page exists.
//         'soon'  -> the page is planned; clicking shows a "Coming soon" notice instead of navigating.
// To launch a page later: build it, then flip its status to 'live'. Nothing else needs to change.

export const ROUTES = [
  { id: 'home', label: 'Home', title: 'Home', path: '/', status: 'live' },
  { id: 'players', label: 'Player Database', title: 'Player Database', path: '/players', status: 'soon' },
  { id: 'compare', label: 'Player Comparison', title: 'Player Comparison', path: '/compare', status: 'soon' },
  { id: 'tactics', label: 'Tactics Lab', title: 'Tactics Lab', path: '/tactics', status: 'soon' },
  { id: 'career', label: 'Career Guide', title: 'Career Guide', path: '/career', status: 'soon' },
  { id: 'academy', label: 'Gameplay Academy', title: 'Gameplay Academy', path: '/academy', status: 'soon' },
  { id: 'community', label: 'Community Hub', title: 'Community Hub', path: '/community', status: 'soon' },
];

// Pages reached from the signed-in avatar menu. All future pages.
export const ACCOUNT_ROUTES = [
  { id: 'profile', label: 'My Profile', title: 'My Profile', path: '/account/profile', status: 'soon' },
  { id: 'queries', label: 'My Queries', title: 'My Queries', path: '/account/queries', status: 'soon' },
  { id: 'articles', label: 'My Articles', title: 'My Articles', path: '/account/articles', status: 'soon' },
  { id: 'saved', label: 'Saved Articles', title: 'Saved Articles', path: '/account/saved', status: 'soon' },
  { id: 'settings', label: 'Account Settings', title: 'Account Settings', path: '/account/settings', status: 'soon' },
];

export const TERMS_ROUTE = { id: 'terms', label: 'Terms and Conditions', title: 'Terms and Conditions', path: '/terms', status: 'soon' };

// Viewport width at which the full horizontal navigation fits. Keep in sync with nav.css.
export const NAV_BREAKPOINT = 1280;
