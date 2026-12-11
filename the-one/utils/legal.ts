// Who runs the app and how to reach them — used by the Privacy Policy, Terms
// of Use and account-deletion pages. Edit ONLY here.
//
// contactEmail is empty until the owner provides a real address. While it is
// empty the legal pages point people to the in-app support chat instead.
// Never put a made-up address, postal address or company number here.
export const LEGAL = {
  operator: 'The One Training',
  contactEmail: '',
  country: 'Iraq',
  // The same country name for the Arabic pages.
  countryAr: 'العراق',
  // Last time the Privacy Policy / Terms text changed (YYYY-MM-DD).
  updated: '2026-12-11',
} as const;

/** In-app place to reach the team when there is no contact email: opens (or starts) the support chat. */
export const SUPPORT_CHAT_PATH = '/profile/messages?coachId=support';
