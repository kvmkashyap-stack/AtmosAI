import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AtmosphereCanvas from "@/components/AtmosphereCanvas";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "AtmosAI - Autonomous Atmospheric Smog Defense Platform",
  description:
    "Intelligent atmospheric defense platform helping families and urban communities navigate severe winter smog and nocturnal thermal inversion with low-emission routines and verified indoor air quality hacks.",
  keywords: [
    "AtmosAI",
    "Winter Smog",
    "Thermal Inversion",
    "Air Quality Index",
    "AQI Telemetry",
    "Corsi-Rosenthal Box",
    "Indoor Air Quality Twin",
    "EPA Mass Balance",
    "Berkeley Earth Cigarettes",
    "Clean Air",
  ],
  authors: [{ name: "AtmosAI Team" }],
  creator: "AtmosAI",
  publisher: "AtmosAI",
  metadataBase: new URL("https://atmosai-aqi.vercel.app"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "AtmosAI - Autonomous Atmospheric Smog Defense Platform",
    description:
      "Autonomous atmospheric defense platform featuring live WAQI telemetry, Diurnal Inversion Radar with convective countdown, and Virtual IAQ Twin Simulator.",
    url: "https://atmosai-aqi.vercel.app",
    siteName: "AtmosAI",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "AtmosAI Emblem",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AtmosAI - Autonomous Atmospheric Smog Defense Platform",
    description:
      "Autonomous atmospheric defense platform featuring live WAQI telemetry, Diurnal Inversion Radar with convective countdown, and Virtual IAQ Twin Simulator.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="min-h-screen flex flex-col antialiased selection:bg-cyan-500 selection:text-slate-950">
        <ThemeProvider>
          <AtmosphereCanvas />
          <Navbar />
          <main className="flex-1 flex flex-col relative z-10">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
