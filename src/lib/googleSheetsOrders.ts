import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { Order } from '../types';

export const GOOGLE_SPREADSHEET_ID = '1zcuQzRSoRKCcnUX4q-ASnFqGlVn9-Y2mxcxk7cCIEkE';
export const GOOGLE_SHEET_URL = `https://docs.google.com/spreadsheets/d/${GOOGLE_SPREADSHEET_ID}/edit`;
export const DEFAULT_GOOGLE_SHEETS_WEBAPP_URL =
  'https://script.google.com/macros/s/AKfycbw7Nr3qPxkh4yyYD8qatZnKpogdgH3_jePGJ-MHTPknFY641EhpMKkOc8ds1PBp_h9gTw/exec';

const ORDERS_STORAGE_KEY = 'ss_sweets_orders';
const WEBAPP_URL_STORAGE_KEY = 'ss_sweets_gsheets_webapp_url';
const FIRESTORE_ORDERS_COLLECTION = 'orders';

const VALID_STATUSES: ReadonlySet<Order['status']> = new Set([
  'pending',
  'processing',
  'out_for_delivery',
  'completed',
  'failed',
]);

function normalizeStatus(value?: string): Order['status'] {
  const normalized = (value || 'pending').trim().toLowerCase().replace(/\s+/g, '_') as Order['status'];
  return VALID_STATUSES.has(normalized) ? normalized : 'pending';
}

export function getGoogleSheetsWebAppUrl(): string {
  try {
    const saved = localStorage.getItem(WEBAPP_URL_STORAGE_KEY)?.trim();
    if (saved && !saved.includes('AKfycbzYvhj7fq66SjpA0lnUGxruUtuL8d2_ztCtlxsYQ7b7mXZ_Qec3Z1kSy3kVY3WZR18Mnw')) {
      return saved;
    }
  } catch {}
  const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  return metaEnv?.VITE_GOOGLE_SHEETS_WEBAPP_URL?.trim() || DEFAULT_GOOGLE_SHEETS_WEBAPP_URL;
}

export function setGoogleSheetsWebAppUrl(url: string): void {
  try {
    const trimmed = url.trim();
    if (trimmed) {
      localStorage.setItem(WEBAPP_URL_STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(WEBAPP_URL_STORAGE_KEY);
    }
  } catch {}
}

export function loadLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalOrders(orders: Order[]): void {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch (e) {
    console.error('Error saving orders to localStorage:', e);
  }
}

/**
 * Saves a newly placed order locally, in Google Sheets (as pending), and in Firestore.
 * Google Sheets sync runs independently so Firestore never blocks it.
 */
export async function createOrderWithSync(order: Order): Promise<void> {
  const existing = loadLocalOrders();
  const updated = [order, ...existing.filter((o) => o.id !== order.id)];
  saveLocalOrders(updated);

  const webAppUrl = getGoogleSheetsWebAppUrl();
  const sheetOrderPayload = {
    id: order.id,
    createdAt: order.createdAt,
    customerInfo: order.customerInfo,
    items: order.items.map((item) => ({
      quantity: item.quantity,
      selectedWeight: item.selectedWeight || '',
      menuItem: {
        id: item.menuItem.id,
        name: item.menuItem.name,
        price: item.menuItem.price,
      },
    })),
    total: order.total,
    paymentMethod: order.paymentMethod,
    status: order.status,
  };

  const sheetsPromise = webAppUrl
    ? fetch(webAppUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'create', order: sheetOrderPayload }),
      }).catch((e) => {
        console.warn('Google Sheets order create sync failed:', e);
      })
    : Promise.resolve();

  const firestoreOrder = JSON.parse(JSON.stringify(order)) as Order;
  const firestorePromise = setDoc(doc(db, FIRESTORE_ORDERS_COLLECTION, order.id), firestoreOrder).catch((e) => {
    console.warn('Firestore order save skipped:', e);
  });

  await Promise.allSettled([sheetsPromise, firestorePromise]);
}

/**
 * Updates order status locally, in Google Sheets, and in Firestore.
 */
export async function updateOrderStatusWithSync(orderId: string, status: Order['status']): Promise<Order[]> {
  const existing = loadLocalOrders();
  const updated = existing.map((o) => (o.id === orderId ? { ...o, status } : o));
  saveLocalOrders(updated);

  const webAppUrl = getGoogleSheetsWebAppUrl();
  const sheetsPromise = webAppUrl
    ? fetch(webAppUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'updateStatus', orderId, status }),
      }).catch((e) => {
        console.warn('Google Sheets status update failed:', e);
      })
    : Promise.resolve();

  const firestorePromise = updateDoc(doc(db, FIRESTORE_ORDERS_COLLECTION, orderId), { status }).catch((e) => {
    console.warn('Firestore order status update skipped:', e);
  });

  await Promise.allSettled([sheetsPromise, firestorePromise]);
  return updated;
}

interface SheetOrderRow {
  id: string;
  createdAt?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  deliveryMethod?: 'delivery' | 'pickup';
  address?: string;
  itemsSummary?: string;
  total?: number;
  paymentMethod?: 'card' | 'upi' | 'cash';
  status?: string;
}

/**
 * Fetches latest order statuses from Google Sheets and reconciles them with local orders.
 * When Google Sheets responds with status "ok", it is treated as the authoritative source
 * of truth so cleared/deleted rows are removed locally while preserving orders created
 * within the last 15 seconds that may still be uploading.
 */
export async function syncOrdersFromCloud(emailFilter?: string): Promise<Order[]> {
  const localOrders = loadLocalOrders();
  const localMap = new Map<string, Order>(localOrders.map((o) => [o.id, o]));
  const normalizedFilter = emailFilter?.trim().toLowerCase();

  const webAppUrl = getGoogleSheetsWebAppUrl();
  if (webAppUrl) {
    try {
      const separator = webAppUrl.includes('?') ? '&' : '?';
      const emailParam = normalizedFilter ? `email=${encodeURIComponent(normalizedFilter)}&` : '';
      const url = `${webAppUrl}${separator}${emailParam}t=${Date.now()}`;

      const response = await fetch(url, { method: 'GET', cache: 'no-store' });
      if (response.ok) {
        const data = await response.json();
        if (data && data.status === 'ok' && Array.isArray(data.orders)) {
          const reconciledMap = new Map<string, Order>();

          // Preserve orders belonging to other emails when filtering for a single customer
          if (normalizedFilter) {
            for (const order of localOrders) {
              if (order.customerInfo.email.toLowerCase() !== normalizedFilter) {
                reconciledMap.set(order.id, order);
              }
            }
          }

          // Preserve very recent local orders (< 15s old) in case POST is still in-flight
          const now = Date.now();
          for (const order of localOrders) {
            const ageMs = now - new Date(order.createdAt).getTime();
            const matchesScope = !normalizedFilter || order.customerInfo.email.toLowerCase() === normalizedFilter;
            if (matchesScope && ageMs >= 0 && ageMs < 15000) {
              reconciledMap.set(order.id, order);
            }
          }

          for (const row of data.orders as SheetOrderRow[]) {
            if (!row.id) continue;
            const sheetStatus = normalizeStatus(row.status);
            const existing = localMap.get(row.id);

            if (existing) {
              reconciledMap.set(row.id, { ...existing, status: sheetStatus });
            } else {
              reconciledMap.set(row.id, {
                id: row.id,
                items: [
                  {
                    menuItem: {
                      id: 'sheet-item',
                      name: row.itemsSummary || 'SS Sweets Order',
                      description: '',
                      price: Number(row.total || 0),
                      category: 'sweets',
                      isVeg: true,
                    },
                    quantity: 1,
                  },
                ],
                customerInfo: {
                  name: row.customerName || 'Customer',
                  email: row.customerEmail || '',
                  phone: row.customerPhone || '',
                  address: row.address || '',
                  deliveryMethod: row.deliveryMethod === 'pickup' ? 'pickup' : 'delivery',
                },
                subtotal: Number(row.total || 0),
                tax: 0,
                deliveryFee: 0,
                total: Number(row.total || 0),
                paymentMethod: row.paymentMethod || 'upi',
                status: sheetStatus,
                createdAt: row.createdAt || new Date().toISOString(),
              });
            }
          }

          const reconciled = Array.from(reconciledMap.values()).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          saveLocalOrders(reconciled);
          return reconciled;
        }
      }
    } catch (e) {
      console.warn('Google Sheets orders fetch failed:', e);
    }
  }

  return [...localOrders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
