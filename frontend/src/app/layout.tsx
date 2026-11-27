import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AtmosphereCanvas from "@/components/AtmosphereCanvas";

export const metadata: Metadata = {
  title: "AtmosAI - Autonomous Atmospheric Smog Defense Platform",
  description:
    "Intelligent atmospheric assistant helping families and urban communities navigate severe winter smog and nocturnal thermal inversion with low-emission routines and verified indoor air quality hacks.",
  keywords: [
    "Air Quality",
    "Winter Smog",
    "Thermal Inversion",
    "Clean Air",
    "Corsi-Rosenthal Box",
    "PM2.5",
    "Berkeley Earth",
    "Urban Pollution Defense",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#040812] dark:text-slate-100 antialiased selection:bg-cyan-500 selection:text-slate-950 transition-colors duration-200">
        <AtmosphereCanvas />
        <Navbar />
        <main className="flex-1 flex flex-col relative z-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
