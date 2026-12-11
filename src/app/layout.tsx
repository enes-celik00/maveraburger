import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import localFont from "next/font/local";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SignatureSprite } from "@/components/signature/SignatureSprite";
import { BRAND } from "@/data/brand";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin", "latin-ext"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
});

const pecita = localFont({
  src: "../fonts/Pecita.woff2",
  variable: "--font-pecita",
  display: "swap",
  weight: "400",
  style: "normal",
  fallback: ["cursive", "sans-serif"],
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} | ${BRAND.slogan}`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.shortDescription,
  openGraph: {
    title: `${BRAND.name} | ${BRAND.slogan}`,
    description: BRAND.shortDescription,
    locale: BRAND.locale,
    type: "website",
    siteName: BRAND.name,
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} | ${BRAND.slogan}`,
    description: BRAND.shortDescription,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F4EBDD",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${montserrat.variable} ${pecita.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-mavera-cream text-mavera-coffee font-sans">
        <SignatureSprite />
        <Header />
        <main id="main-content" className="flex-1 flex flex-col">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
