import type { Metadata } from "next";
import type React from "react";
import { Geist, Geist_Mono } from "next/font/google";
import CustomCursor from "@/components/Cursor";
import SplashCursor from "@/components/SplashCursor";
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
  title: "Supun Yasantha | Portfolio",
  description: "Full-stack Developer & Editor Portfolio",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`relative ${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="antialiased" suppressHydrationWarning>
        <SplashCursor
          SIM_RESOLUTION={128}
          DYE_RESOLUTION={512}
          PRESSURE_ITERATIONS={24}
          DENSITY_DISSIPATION={3.0}
          VELOCITY_DISSIPATION={2.0}
          PRESSURE={0.8}
          CURL={30}
          SPLAT_RADIUS={0.25}
          SPLAT_FORCE={6000}
          COLOR_UPDATE_SPEED={15}
          SHADING={true}
          RAINBOW_MODE={true}
        />
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}

