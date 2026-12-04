import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
  /** Verfügbarer Lagerbestand (zum Begrenzen der Menge) */
  stock?: number;
}

export interface CartProductInfo {
  id: number;
  name: string;
  price: number;
  image: string;
  stock: number;
  available: boolean;
}

interface CartStore {
  items: CartItem[];
  /** Fügt einen Artikel hinzu. Gibt false zurück, wenn der Lagerbestand erreicht ist. */
  addItem: (item: CartItem) => boolean;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, delta: number) => void;
  clearCart: () => void;
  /** Gleicht den Warenkorb mit den aktuellen Shop-Daten ab. Gibt Hinweise zu Änderungen zurück. */
  syncItems: (products: CartProductInfo[]) => string[];
  totalItems: () => number;
  subtotal: () => number;
}

const clampQty = (qty: number, stock?: number) =>
  Math.max(1, typeof stock === 'number' ? Math.min(qty, Math.max(stock, 1)) : qty);

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (newItem) => {
        const existing = get().items.find((item) => item.id === newItem.id);
        const stock = newItem.stock ?? existing?.stock;
        if (typeof stock === 'number' && stock <= 0) return false;
        if (existing) {
          if (typeof stock === 'number' && existing.quantity >= stock) return false;
          set((state) => ({
            items: state.items.map((item) =>
              item.id === newItem.id ? { ...item, ...newItem, quantity: item.quantity + 1, stock } : item
            ),
          }));
          return true;
        }
        set((state) => ({ items: [...state.items, { ...newItem, quantity: 1, stock }] }));
        return true;
      },
      removeItem: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
      updateQuantity: (id, delta) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, quantity: clampQty(item.quantity + delta, item.stock) } : item
          ),
        })),
      clearCart: () => set({ items: [] }),
      syncItems: (products) => {
        const notices: string[] = [];
        const next: CartItem[] = [];
        for (const item of get().items) {
          const p = products.find((x) => x.id === item.id);
          if (!p || !p.available) {
            notices.push(`«${item.name}» ist nicht mehr verfügbar und wurde entfernt.`);
            continue;
          }
          if (Math.abs(p.price - item.price) > 0.001) {
            notices.push(`Der Preis von «${p.name}» wurde auf CHF ${p.price.toFixed(2)} aktualisiert.`);
          }
          const quantity = clampQty(item.quantity, p.stock);
          if (quantity < item.quantity) {
            notices.push(`Von «${p.name}» sind nur noch ${p.stock} Stück verfügbar.`);
          }
          next.push({ ...item, name: p.name, price: p.price, image: p.image || item.image, stock: p.stock, quantity });
        }
        set({ items: next });
        return notices;
      },
      totalItems: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    }),
    {
      name: 'cart-storage',
    }
  )
);

/** Lädt die aktuellen Produktdaten und gleicht den Warenkorb ab. */
export async function refreshCart(): Promise<string[]> {
  const items = useCartStore.getState().items;
  if (!items.length) return [];
  try {
    const res = await fetch('/api/cart/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: items.map((i) => i.id) }),
    });
    if (!res.ok) return [];
    return useCartStore.getState().syncItems(await res.json());
  } catch {
    return [];
  }
}
