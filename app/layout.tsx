import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BOOKT — VIP Table Bookings in Abuja",
  description: "Book VIP tables at Abuja's best nightclubs. Instant confirmation, 20% deposit, balance at the door. Cage, Tokyo Nightlife, Fuego, Magic City, Moscow and more.",
  keywords: "Abuja nightlife, VIP table booking, Abuja clubs, bottle service, Cage Abuja, Tokyo Nightlife, Fuego Abuja, Magic City Abuja, Moscow Abuja",
  openGraph: {
    title: "BOOKT — VIP Table Bookings in Abuja",
    description: "Book VIP tables at Abuja's best nightclubs. Instant confirmation.",
    siteName: "BOOKT",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
