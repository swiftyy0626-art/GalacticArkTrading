export type CartEntry = { id: string; qty: number };

const STORAGE_KEY = 'gr_ark_cart_v1';

export function loadCart(): CartEntry[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) return saved;
  } catch {
    /* ignore */
  }
  return [];
}

export function saveCart(cart: CartEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    /* ignore */
  }
}

export function formatNumber(num: number): number | string {
  return Number(num || 0).toLocaleString('en-US');
}
