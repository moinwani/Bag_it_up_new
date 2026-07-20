import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/lib/auth-context";
import { AnalyticsScripts } from "@/components/AnalyticsScripts";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Bag It Up | Luxury Fashion Bags & Designer Handbags",
    template: "%s | Bag It Up",
  },
  description:
    "Discover exquisite luxury bags crafted with premium materials. Shop designer handbags, leather totes, sling bags, and exclusive luxury collections at Bag It Up.",
  keywords: "luxury bags, designer handbags, premium leather bags, tote bags, sling bags, fashion bags, luxury collection, Indian luxury brand",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://bagitup.com"),
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Bag It Up",
    title: "Bag It Up | Luxury Fashion Bags & Designer Handbags",
    description: "Discover exquisite luxury bags crafted with premium materials. Shop designer handbags, leather totes, and exclusive collections.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bag It Up | Luxury Fashion Bags",
    description: "Discover exquisite luxury bags crafted with premium materials.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
  },
  verification: {
    google: "your-google-verification-code",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfairDisplay.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-luxury-cream">
        <AnalyticsScripts />
        <AuthProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
