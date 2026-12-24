
"use client";

import { ThemeProvider } from "next-themes";

import { Toaster } from "sonner";

import type { ReactNode } from "react";

import {
  AuthProvider
} from "@/context/AuthContext";

import {
  CartProvider
} from "@/context/CartContext";

export default function Providers({
  children,
}: {
  children: ReactNode;
}) {

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <AuthProvider>
        <CartProvider>

          {children}

          <Toaster
            position="top-right"
            richColors
            closeButton
          />

        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
