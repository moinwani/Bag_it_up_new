import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AuthProvider } from "@/lib/auth-context";
import { AnalyticsScripts } from "@/components/AnalyticsScripts";
import { FavouriteToast } from "@/components/FavouriteToast";
import { SwipeNavigation } from "@/components/SwipeNavigation";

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
    default: "Bag It Up | Women's Bags & Purses in Srinagar — Pay on Delivery",
    template: "%s | Bag It Up Srinagar",
  },
  description:
    "Quality women's bags and purses in Srinagar, ₹500–₹4,000. Same / next-day doorstep delivery across Srinagar. Pay on delivery — cash or UPI. Visit our shop in Lalbazar, near Eves Garden School.",
  keywords: "bags in Srinagar, purses Srinagar, ladies bags Srinagar, handbags Kashmir, bag shop Lalbazar, women's bags cash on delivery Srinagar, sling bags Srinagar, tote bags Srinagar",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://bag-it-up-new.vercel.app"),
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Bag It Up",
    title: "Bag It Up | Srinagar's Own Bag Store",
    description: "Quality women's bags and purses, delivered to your door in Srinagar. Pay only when your bag is in your hands — cash or UPI.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bag It Up | Srinagar's Own Bag Store",
    description: "Quality bags and purses, delivered to your door in Srinagar. Pay at your door — cash or UPI.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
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
          <FavouriteToast />
          <SwipeNavigation />
        </AuthProvider>
      </body>
    </html>
  );
}
