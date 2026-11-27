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
