import type { Metadata } from "next";
import { Hind_Siliguri, Noto_Sans_Bengali, Work_Sans } from "next/font/google";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const notoSansBengali = Noto_Sans_Bengali({
  variable: "--font-noto-bengali",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "APONYA — আপন্যা | Community Support & Public Aid Coordination",
  description:
    "Connect citizens, volunteers, NGOs, government organizations, and community organizations across Dhaka's 8 Aponya operational zones.",
  icons: {
    icon: "/images/aponya-icon.png?v=2",
    shortcut: "/images/aponya-icon.png?v=2",
    apple: "/images/aponya-icon.png?v=2",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${hindSiliguri.variable} ${notoSansBengali.variable} ${workSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-ink">
        {children}
      </body>
    </html>
  );
}
