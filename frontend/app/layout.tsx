import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CommandPalette from "@/components/CommandPalette";
import Providers from "@/components/Providers";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VisionFlow AI — Intelligent Traffic Monitoring System",
  description: "AI-Powered intelligent traffic monitoring system. Real-time vehicle detection, tracking, counting, and smart signal recommendations.",
  keywords: ["Traffic AI", "Computer Vision", "YOLO", "ByteTrack", "Smart City", "Chandhru M", "SKCT"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-[#05070B] text-[#F8FAFC] antialiased flex flex-col font-sans selection:bg-[#00E5FF]/30 selection:text-white">
        <Providers>
          <Navbar />
          <CommandPalette />
          <main className="flex-1 flex flex-col">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
