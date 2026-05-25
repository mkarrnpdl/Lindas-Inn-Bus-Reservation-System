// src/guards/NavigationGuard.js
// A session-only flag proving the user navigated via a button, not a direct URL.
// sessionStorage is wiped automatically when the tab/browser closes,
// so pasting a URL in a fresh tab will never find the flag.

const NAV_KEY = 'innbus_nav_intent';

export const setNavIntent = (intent) => {
  sessionStorage.setItem(NAV_KEY, intent);
};

export const consumeNavIntent = (expected) => {
  const intent = sessionStorage.getItem(NAV_KEY);
  return intent === expected;
};

export const clearNavIntent = () => {
  sessionStorage.removeItem(NAV_KEY);
};