import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Fraunces, Manrope, Noto_Sans_Devanagari } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const deva = Noto_Sans_Devanagari({ subsets: ["devanagari"], weight: "500", variable: "--font-deva", display: "swap", preload: false });

export const metadata: Metadata = {
  title: "Pahadi · Multi-modal Himalayan Trip Planner",
  description:
    "Plan trains, HRTC/UTC/JKRTC buses and last-mile cabs to 170+ snowfall and hill destinations in Himachal, Uttarakhand, J&K and Ladakh, with indicative trip costs in ₹ and ground-reality tips.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e9e0d4" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1215" },
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem('pahadi-theme');if(t!=='dark'&&t!=='light'){t=localStorage.getItem('himraah-theme');if(t==='dark'||t==='light')localStorage.setItem('pahadi-theme',t);}var d=t==='dark';var r=document.documentElement;if(d){r.classList.add('dark');}else{r.classList.remove('dark');}r.style.colorScheme=d?'dark':'light';}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fraunces.variable} ${manrope.variable} ${deva.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
