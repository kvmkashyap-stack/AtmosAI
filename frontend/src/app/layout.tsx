import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AtmosphereCanvas from "@/components/AtmosphereCanvas";

export const metadata: Metadata = {
  title: "AtmosAI - GenAI Smog Defense & Thermal Inversion Assistant",
  description:
    "AI-powered atmospheric assistant helping families and urban communities navigate severe winter smog and nocturnal thermal inversion with low-emission routines and verified indoor air quality hacks.",
  keywords: [
    "Air Quality",
    "Winter Smog",
    "Thermal Inversion",
    "GenAI",
    "LangGraph",
    "Corsi-Rosenthal Box",
    "PM2.5",
    "Berkeley Earth",
    "Google Build with AI",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className="min-h-screen flex flex-col bg-[#040812] text-slate-100 antialiased selection:bg-cyan-500 selection:text-slate-950">
        <AtmosphereCanvas />
        <Navbar />
        <main className="flex-1 flex flex-col relative z-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
