
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";

import { toast } from "sonner";

import { useAuth } from "./AuthContext";

import {
  getCart,
  addCartItem,
  updateCartItem,
} from "@/lib/commerce";

import { errorMessage } from "@/lib/api";

import type { Cart } from "@/lib/types";

interface CartContextType {
  cart: Cart | null;
  loading: boolean;
  busy: boolean;
  error: string;
  count: number;

  refresh: () => Promise<void>;

  add: (
    dishId: string,
    quantity?: number
  ) => Promise<void>;

  update: (
    dishId: string,
    quantity: number
  ) => Promise<void>;
}

const CartContext =
  createContext<CartContextType | null>(null);

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {

  const { token } = useAuth();

  const [cart, setCart] =
    useState<Cart | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const lock = useRef(false);
  const sequence = useRef(0);

  const refresh = useCallback(async () => {

    const requestId = ++sequence.current;

    if (!token) {
      setCart(null);
      setError("");
      return;
    }

    setLoading(true);

    try {

      const result = await getCart(token);

      if (requestId === sequence.current) {
        setCart(result);
        setError("");
      }

    } catch (error) {

      if (requestId === sequence.current) {
        setError(errorMessage(error));
      }

    } finally {

      if (requestId === sequence.current) {
        setLoading(false);
      }
    }

  }, [token]);

  useEffect(() => {

    setCart(null);
    void refresh();

    if (!token) return;

    const interval = window.setInterval(() => {

      if (!document.hidden && !lock.current) {
        void refresh();
      }

    }, 5000);

    return () => {
      window.clearInterval(interval);
      sequence.current++;
    };

  }, [token, refresh]);

  async function mutate(
    operation: () => Promise<unknown>,
    message: string
  ) {

    if (!token || lock.current) return;

    lock.current = true;
    setBusy(true);

    try {
      await operation();
      await refresh();
      toast.success(message);

    } catch (error) {
      toast.error(errorMessage(error));
      await refresh();

    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function add(
    dishId: string,
    quantity = 1
  ) {

    if (!token) return;

    await mutate(
      () => addCartItem(token, dishId, quantity),
      "Item added to your cart"
    );
  }

  async function update(
    dishId: string,
    quantity: number
  ) {

    if (!token) return;

    await mutate(
      () => updateCartItem(token, dishId, quantity),
      quantity === 0
        ? "Item removed"
        : "Cart updated"
    );
  }

  const count = cart?.items.reduce(
    (sum, item) => sum + item.quantity,
    0
  ) ?? 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        busy,
        error,
        count,
        refresh,
        add,
        update,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {

  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart requires CartProvider"
    );
  }

  return context;
}
