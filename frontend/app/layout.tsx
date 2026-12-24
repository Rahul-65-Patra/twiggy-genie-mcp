
import type { Metadata } from "next";

import Providers from "@/components/Providers";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Twiggy Genie | Good food. Just ask.",
    template: "%s | Twiggy Genie",
  },

  description:
    "Discover food that matches your taste, diet and budget with an intelligent MCP-powered food ordering assistant.",

  applicationName: "Twiggy Genie",

  keywords: [
    "AI food ordering",
    "Twiggy Genie",
    "Gemini AI",
    "MCP",
    "Food discovery",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
