import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/data";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

function getSessionId(): string {
  let id = localStorage.getItem("savaro-session-id");
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem("savaro-session-id", id);
  }
  return id;
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

async function apiAddToCart(item: CartItem) {
  try {
    const sessionId = getSessionId();
    await fetch(`${BASE}/api/cart/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, ...item }),
    });
  } catch {
  }
}

async function apiUpdateCart(productId: string, quantity: number) {
  try {
    const sessionId = getSessionId();
    await fetch(`${BASE}/api/cart/update`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, productId, quantity }),
    });
  } catch {
  }
}

async function apiRemoveFromCart(productId: string) {
  try {
    const sessionId = getSessionId();
    await fetch(`${BASE}/api/cart/remove?sessionId=${sessionId}&productId=${productId}`, {
      method: "DELETE",
    });
  } catch {
  }
}

async function apiClearCart() {
  try {
    const sessionId = getSessionId();
    await fetch(`${BASE}/api/cart/clear?sessionId=${sessionId}`, {
      method: "DELETE",
    });
  } catch {
  }
}

interface CartState {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) => {
        const productId = product.slug;
        const cartItem: CartItem = {
          productId,
          name: product.name,
          price: product.price,
          quantity,
          image: product.image,
        };
        set((state) => {
          const existing = state.items.find((i) => i.productId === productId);
          if (existing) {
            const updated = state.items.map((i) =>
              i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i
            );
            apiUpdateCart(productId, existing.quantity + quantity);
            return { items: updated };
          }
          apiAddToCart(cartItem);
          return { items: [...state.items, cartItem] };
        });
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }));
        apiRemoveFromCart(productId);
      },

      updateQuantity: (productId, quantity) => {
        set((state) => {
          if (quantity <= 0) {
            apiRemoveFromCart(productId);
            return { items: state.items.filter((i) => i.productId !== productId) };
          }
          apiUpdateCart(productId, quantity);
          return {
            items: state.items.map((i) =>
              i.productId === productId ? { ...i, quantity } : i
            ),
          };
        });
      },

      clearCart: () => {
        set({ items: [] });
        apiClearCart();
      },

      get totalItems() {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      get totalPrice() {
        return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
      },
    }),
    {
      name: "savaro-cart",
    }
  )
);
