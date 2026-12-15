import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Unbounded } from "next/font/google";
import "./globals.css";
import { RecoveryListener } from "@/components/recovery-listener";
import { I18nProvider } from "@/components/i18n-provider";
import { getI18n } from "@/lib/i18n";

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Display-font voor koppen en prijzen, net als de marketingsite (merkherkenning).
const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

export const metadata: Metadata = {
  title: "MyGigs: Be the star you want to be",
  description:
    "Het boekingsplatform voor DJ's en events. Transparante tarieven en veilige betaling via escrow.",
  manifest: "/manifest.webmanifest",
  // iOS pakt het beginschermicoon hiervandaan, niet uit het manifest. Zonder
  // deze regel zet een iPhone een schermafdruk van de pagina op je beginscherm.
  icons: {
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    // "black" (ondoorzichtig) zodat iOS de inhoud in de geïnstalleerde app onder
    // de statusbalk/Dynamic Island plaatst, net als in Safari. "black-translucent"
    // liet de inhoud fullscreen achter de camera lopen.
    statusBarStyle: "black",
    title: "MyGigs",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, t } = await getI18n();
  return (
    <html
      lang={locale}
      className={`${geistSans.variable} ${geistMono.variable} ${unbounded.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <div className="app-bg" aria-hidden="true" />
        <RecoveryListener />
        <I18nProvider locale={locale} dict={t}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
