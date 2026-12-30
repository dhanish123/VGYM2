import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GymServiceDTO } from '@vgym/shared';

export interface CartItem {
  service: GymServiceDTO;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  totalPrice: number;
  addToCart: (service: GymServiceDTO) => void;
  updateQuantity: (serviceId: string, quantity: number) => void;
  removeFromCart: (serviceId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_KEY = 'vgym_mobile_cart';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(CART_KEY)
      .then((raw) => {
        if (raw) setItems(JSON.parse(raw));
      })
      .catch(() => {});
  }, []);

  const persist = (next: CartItem[]) => {
    setItems(next);
    AsyncStorage.setItem(CART_KEY, JSON.stringify(next)).catch(() => {});
  };

  const addToCart = (service: GymServiceDTO) => {
    const existing = items.find((i) => i.service.id === service.id);
    if (existing) {
      persist(
        items.map((i) =>
          i.service.id === service.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      );
    } else {
      persist([...items, { service, quantity: 1 }]);
    }
  };

  const updateQuantity = (serviceId: string, quantity: number) => {
    if (quantity <= 0) {
      persist(items.filter((i) => i.service.id !== serviceId));
      return;
    }
    persist(
      items.map((i) => (i.service.id === serviceId ? { ...i, quantity } : i))
    );
  };

  const removeFromCart = (serviceId: string) => {
    persist(items.filter((i) => i.service.id !== serviceId));
  };

  const clearCart = () => persist([]);

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.service.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        totalPrice,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
