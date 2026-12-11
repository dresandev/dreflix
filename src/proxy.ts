import { NextResponse, type NextRequest } from "next/server"
import { CK_SESSION_ID } from "~/constants"

// Only private routes go through the proxy: public pages are static and must not
// invoke a function. Bots are blocked by the Vercel Firewall rule in vercel.json.
export function proxy(req: NextRequest) {
  const isLoggedIn = req.cookies.has(CK_SESSION_ID)

  if (!isLoggedIn) {
    return NextResponse.redirect(new URL("/", req.url))
  }
}

// Keep in sync with privateRoutes in ~/routes (the matcher must be a static value)
export const config = {
  matcher: ["/favorites"],
}
