// Default profile picture for new accounts: the person's initials on a plain
// background, as an inline SVG. Replaces the random stock / stranger photos
// (picsum.photos, i.pravatar.cc) new accounts used to get.
export function initialsAvatar(firstName: string, lastName = ''): string {
  const initials = (firstName.trim().charAt(0) + lastName.trim().charAt(0)).toUpperCase() || '?';
  const safe = initials.replace(/[<>&"']/g, '');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">` +
    `<rect width="200" height="200" fill="#111111"/>` +
    `<text x="100" y="100" dy="0.35em" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="80" font-weight="700" fill="#ffffff">${safe}</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
