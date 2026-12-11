import { updateSession } from '@/lib/supabase/middleware'
import { DESIGN_COOKIE, SWITCHABLE_PAGES, newDesignPath } from '@/lib/design-version'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // The new design answers at the ordinary addresses unless the visitor has switched back to the old one.
  // Its pages use sample content and no sign-in, so they skip the session check below.
  const path = request.nextUrl.pathname
  if (SWITCHABLE_PAGES.includes(path) && request.cookies.get(DESIGN_COOKIE)?.value !== 'old') {
    const url = request.nextUrl.clone()
    url.pathname = newDesignPath(path)
    return NextResponse.rewrite(url)
  }

  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
