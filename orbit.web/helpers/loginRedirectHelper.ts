/** Builds the login URL, remembering the page the user was trying to reach. */
export const getLoginUrl = (pathname: string, search: string): string => {
  // Already on login, so keep whatever destination it has
  if (pathname === '/login') return `/login${search}`
  if (pathname === '/') return '/login'

  return `/login?next=${encodeURIComponent(`${pathname}${search}`)}`
}

/** Reads the page to open after login. Only allows paths on this site. */
export const getSafeNextPath = (search: string): string => {
  const next = new URLSearchParams(search).get('next')
  if (next === null || !next.startsWith('/')) return '/'

  // Resolving against a dummy origin catches things like //evil.com and /\evil.com
  const base = 'http://orbit.local'
  try {
    const url = new URL(next, base)
    return url.origin === base && !url.pathname.startsWith('//') ? `${url.pathname}${url.search}` : '/'
  } catch {
    return '/'
  }
}
