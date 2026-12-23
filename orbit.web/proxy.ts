import { NextRequest, NextResponse } from 'next/server'
import { isTokenExpired } from './helpers/jwtHelper'
import { getLoginUrl, getSafeNextPath } from './helpers/loginRedirectHelper'

// Configuration
// Use environment variables for configuration
let API_BASE_URL = process.env.API_BASE_URL

if (process.env.NODE_ENV === 'development') {
  API_BASE_URL = 'https://localhost:7248/api'
}

const ACCESS_TOKEN_COOKIE = 'accessToken'
const REFRESH_TOKEN_COOKIE = 'refreshToken'

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const cookies = request.cookies
  const accessToken = cookies.get(ACCESS_TOKEN_COOKIE)?.value
  const refreshToken = cookies.get(REFRESH_TOKEN_COOKIE)?.value

  // The mobile app's bank callback opens in the phone's browser, which has no web session.
  // It only hands the user back to the app, so it never needs a login
  if (pathname === '/gocardless-callback/app') {
    return NextResponse.next()
  }

  // Remember where the user was heading so login can send them back there
  const loginUrl = new URL(getLoginUrl(pathname, request.nextUrl.search), request.url)

  // Define public routes that don't require authentication
  const publicRoutes = ['/login', '/register', '/forgot-password']
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))

  // If user is on login page and already authenticated with valid token, redirect to home
  if (pathname === '/login' && accessToken !== undefined && !isTokenExpired(accessToken)) {
    return NextResponse.redirect(new URL(getSafeNextPath(request.nextUrl.search), request.url))
  }

  // Check if we need to refresh the token:
  // 1. Access token is missing OR expired
  // 2. Refresh token exists
  const needsRefresh =
    refreshToken !== undefined &&
    (accessToken === undefined || isTokenExpired(accessToken))

  if (needsRefresh) {
    try {
      console.log('Access token expired or missing, attempting refresh...')
      const refreshRes = await fetch(`${API_BASE_URL}/Auth/RefreshToken`, {
        method: 'POST',
        headers: {
          // forward only the refreshToken cookie
          'Cookie': `${REFRESH_TOKEN_COOKIE}=${refreshToken}`,
        },
      })

      if (refreshRes.ok) {
        // Pull out all Set-Cookie headers
        const setCookieHeaders: string[] =
          refreshRes.headers.getSetCookie?.() ??
          (refreshRes.headers.get('set-cookie') !== null
            ? refreshRes.headers.get('set-cookie')!.split(/,(?=[^ ;]+=)/)
            : [])

        // Extract the new accessToken value
        let newAccessTokenValue: string | undefined
        for (const header of setCookieHeaders) {
          if (header.startsWith(`${ACCESS_TOKEN_COOKIE}=`)) {
            const [pair] = header.split('; ')
            newAccessTokenValue = pair.split('=')[1]
            break
          }
        }

        if (newAccessTokenValue !== undefined) {
          const originalCookies = request.headers.get('cookie')
          const filtered = originalCookies !== null
            ? originalCookies.split('; ').filter((c) => !c.startsWith(`${ACCESS_TOKEN_COOKIE}=`))
            : []

          filtered.push(`${ACCESS_TOKEN_COOKIE}=${newAccessTokenValue}`)
          const newCookieHeader = filtered.join('; ')

          // Clone request headers and override the Cookie header
          const newHeaders = new Headers(request.headers)
          newHeaders.set('cookie', newCookieHeader)

          // Prepare the middleware response:
          const response = NextResponse.next({
            request: {
              headers: newHeaders,
            },
          })

          // Also re-apply all Set-Cookie headers so the browser stores them
          for (const header of setCookieHeaders) {
            response.headers.append('set-cookie', header)
          }

          return response
        }
      } else {
        // Refresh failed - redirect to login
        console.error('Token refresh failed in middleware, redirecting to login')
        const response = NextResponse.redirect(loginUrl)
        // Clear the cookies
        response.cookies.delete(ACCESS_TOKEN_COOKIE)
        response.cookies.delete(REFRESH_TOKEN_COOKIE)
        return response
      }
    } catch (error) {
      console.error('Error during token refresh:', error)
      // On error, also redirect to login
      const response = NextResponse.redirect(loginUrl)
      response.cookies.delete(ACCESS_TOKEN_COOKIE)
      response.cookies.delete(REFRESH_TOKEN_COOKIE)
      return response
    }
  }

  //Check if user is authenticated for protected routes
  if (!isPublicRoute && accessToken === undefined && refreshToken === undefined) {
    // User is not authenticated and trying to access a protected route
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}


export const config = {
  matcher: [
    '/((?!_next/static|_next/image|api|favicon.ico).*)',
  ],
}
