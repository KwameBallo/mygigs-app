import type { NextConfig } from "next"

// Security headers (ISO/IEC 27001:2022 Annex A 8.20/8.23/8.26 — netwerk- en
// applicatiebeveiliging). Beschermen tegen clickjacking, MIME-sniffing,
// protocol-downgrade en beperken welke bronnen de browser mag laden.
const securityHeaders = [
  // Forceer HTTPS voor 2 jaar, inclusief subdomeinen (HSTS).
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // Geen MIME-type sniffing.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Geen embedding in iframes van derden (clickjacking).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Beperk referrer-informatie naar externe sites.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Schakel ongebruikte, gevoelige browser-API's uit.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(self), payment=()",
  },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  // NB: de Content-Security-Policy wordt per request met een NONCE gezet in de
  // middleware (lib/supabase/middleware.ts + middleware.ts) — dat is sterker dan
  // 'unsafe-inline' voor scripts. Daarom staat hij hier bewust NIET meer statisch.
]

const nextConfig: NextConfig = {
  // Verberg de framework-versie in de response-headers (information disclosure).
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ]
  },
  // De marketing woont nu op de losse site (www.mygigs.nl). De app draait op
  // app.mygigs.nl; de root gaat naar /login en de oude marketingpaden sturen we
  // door naar de site, zodat bestaande links blijven werken.
  async redirects() {
    return [
      { source: "/", destination: "/login", permanent: false },
      { source: "/word-dj", destination: "https://www.mygigs.nl/dj-worden", permanent: false },
      { source: "/zakelijk", destination: "https://www.mygigs.nl/zakelijk", permanent: false },
      { source: "/privacy", destination: "https://www.mygigs.nl/privacy", permanent: false },
      { source: "/voorwaarden", destination: "https://www.mygigs.nl/voorwaarden", permanent: false },
      { source: "/klantenservice", destination: "https://www.mygigs.nl/klantenservice", permanent: false },
    ]
  },
}

export default nextConfig
