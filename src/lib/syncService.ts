/**
 * Real-time Synchronization Service for SS Sweets
 * 
 * Strict Architecture:
 * 1. EXISTING MENU ITEMS (from data.ts):
 *    - Always retain their original images, descriptions, prices, and layouts directly from code.
 *    - NEVER fetched over or erased by database fetches.
 *    - Only specific Sold Out toggles or explicit image updates are applied over them.
 * 
 * 2. ADMIN-ADDED NEW ITEMS:
 *    - Stored in Firebase Firestore ('admin_custom_products') and LocalStorage.
 *    - Fetched in real-time from Firebase and displayed seamlessly in the User Panel.
 *    - Deletion of an admin-added item safely removes it from Firebase and the User Panel.
 */

import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  deleteDoc
} from 'firebase/firestore';
import { db } from './firebase';
import { MenuItem } from '../types';
import { MENU_ITEMS } from '../data';

const CUSTOM_ITEMS_STORAGE_KEY = 'ss_sweets_custom_items';
const OVERRIDES_STORAGE_KEY = 'ss_sweets_item_overrides';
const BROADCAST_CHANNEL_NAME = 'ss_sweets_menu_sync_channel';
const FIRESTORE_CUSTOM_COLLECTION = 'admin_custom_products';
const FIRESTORE_OVERRIDES_DOC = 'admin_item_overrides';

interface ItemOverrides {
  imageOverrides: Record<string, string>; // itemId -> newImageDataUrl
  soldOutIds: string[];                  // itemIds marked as SOLD OUT
  deletedBaseIds: string[];              // base itemIds deleted by admin
}

type SyncListener = (items: MenuItem[]) => void;
const listeners = new Set<SyncListener>();

// Cache states
let customItemsCache: MenuItem[] = loadLocalCustomItems();
let overridesCache: ItemOverrides = loadLocalOverrides();

function loadLocalCustomItems(): MenuItem[] {
  try {
    const raw = localStorage.getItem(CUSTOM_ITEMS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  return [];
}

function loadLocalOverrides(): ItemOverrides {
  try {
    const raw = localStorage.getItem(OVERRIDES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        imageOverrides: parsed.imageOverrides || {},
        soldOutIds: parsed.soldOutIds || [],
        deletedBaseIds: parsed.deletedBaseIds || []
      };
    }
  } catch (e) {}
  return {
    imageOverrides: {},
    soldOutIds: [],
    deletedBaseIds: []
  };
}

/**
 * Combines existing default items (from data.ts) with admin-added custom items
 * GUARANTEE: Existing items keep their authentic images unless explicitly overridden!
 */
export function buildCompositeMenu(): MenuItem[] {
  // 1. Process base items from data.ts
  const baseItems: MenuItem[] = MENU_ITEMS
    .filter(item => !overridesCache.deletedBaseIds.includes(item.id))
    .map(item => {
      const hasImageOverride = overridesCache.imageOverrides[item.id];
      const isSoldOut = overridesCache.soldOutIds.includes(item.id);

      return {
        ...item,
        // Keep original authentic image from data.ts unless specifically replaced
        image: hasImageOverride || item.image,
        // Mark sold out if toggled by admin
        isAvailable: isSoldOut ? false : (item.isAvailable !== false)
      };
    });

  // 2. Process admin-added custom items (stored & fetched from Firebase)
  const customItems: MenuItem[] = customItemsCache.map(item => {
    const isSoldOut = overridesCache.soldOutIds.includes(item.id);
    const hasImageOverride = overridesCache.imageOverrides[item.id];

    return {
      ...item,
      image: hasImageOverride || item.image,
      isAvailable: isSoldOut ? false : (item.isAvailable !== false)
    };
  });

  // New admin items appear on top, followed by existing items
  return [...customItems, ...baseItems];
}

// BroadcastChannel for instant inter-tab communication
let broadcastChannel: BroadcastChannel | null = null;
try {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    broadcastChannel.onmessage = (event) => {
      if (event.data?.type === 'SYNC_STATE') {
        if (event.data.customItems) customItemsCache = event.data.customItems;
        if (event.data.overrides) overridesCache = event.data.overrides;
        triggerListeners(false);
      }
    };
  }
} catch (e) {}

// Storage event listener for cross-tab sync
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === CUSTOM_ITEMS_STORAGE_KEY || e.key === OVERRIDES_STORAGE_KEY) {
      customItemsCache = loadLocalCustomItems();
      overridesCache = loadLocalOverrides();
      triggerListeners(false);
    }
  });
}

function triggerListeners(broadcast: boolean = true) {
  const composite = buildCompositeMenu();

  // Save to localStorage
  try {
    localStorage.setItem(CUSTOM_ITEMS_STORAGE_KEY, JSON.stringify(customItemsCache));
    localStorage.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(overridesCache));
    localStorage.setItem('ss_sweets_menu_items', JSON.stringify(composite));
  } catch (e) {}

  // Broadcast to other tabs
  if (broadcast && broadcastChannel) {
    try {
      broadcastChannel.postMessage({
        type: 'SYNC_STATE',
        customItems: customItemsCache,
        overrides: overridesCache
      });
    } catch (e) {}
  }

  // Notify active components
  listeners.forEach(listener => {
    try {
      listener(composite);
    } catch (err) {
      console.error('Error notifying sync listener:', err);
    }
  });
}

/**
 * Get current menu items immediately
 */
export function getInitialMenuItems(): MenuItem[] {
  return buildCompositeMenu();
}

/**
 * Subscribe to menu updates:
 * - Fetches new items added by Admin from Firebase collection ('admin_custom_products')
 * - Preserves all existing default items & images from data.ts
 */
export function subscribeToMenuUpdates(callback: SyncListener): () => void {
  listeners.add(callback);

  // Send current composite immediately
  callback(buildCompositeMenu());

  // Listen to Admin-Added items in Firebase Firestore
  let unsubscribeCustom = () => {};
  let unsubscribeOverrides = () => {};

  try {
    // 1. Fetch custom items added by Admin from Firebase
    const customColRef = collection(db, FIRESTORE_CUSTOM_COLLECTION);
    unsubscribeCustom = onSnapshot(customColRef, (snapshot) => {
      const fetchedCustom: MenuItem[] = [];
      snapshot.forEach(docSnap => {
        fetchedCustom.push({ id: docSnap.id, ...docSnap.data() } as MenuItem);
      });
      customItemsCache = fetchedCustom;
      triggerListeners(true);
    }, (err) => {
      console.warn('Firebase custom products note:', err.message);
    });

    // 2. Fetch overrides (Sold Out status & image changes) from Firebase
    const overridesDocRef = doc(db, 'store_settings', FIRESTORE_OVERRIDES_DOC);
    unsubscribeOverrides = onSnapshot(overridesDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as ItemOverrides;
        overridesCache = {
          imageOverrides: data.imageOverrides || {},
          soldOutIds: data.soldOutIds || [],
          deletedBaseIds: data.deletedBaseIds || []
        };
        triggerListeners(true);
      }
    }, (err) => {
      console.warn('Firebase overrides note:', err.message);
    });

  } catch (err) {
    console.warn('Firebase real-time sync init warning:', err);
  }

  return () => {
    listeners.delete(callback);
    unsubscribeCustom();
    unsubscribeOverrides();
  };
}

/**
 * 1. Admin adds a NEW item:
 * - Stored in Firebase Firestore ('admin_custom_products')
 * - Automatically fetched and displayed in User Panel
 */
export async function addProductWithImageSync(
  newImageDataUrl: string, 
  sweetName: string, 
  _currentItems: MenuItem[]
): Promise<MenuItem[]> {
  const newId = `custom-sweet-${Date.now()}`;
  const newItem: MenuItem = {
    id: newId,
    name: sweetName.trim() || `Special Sweet ${customItemsCache.length + 1}`,
    description: 'Freshly prepared traditional sweet with 100% pure desi ghee and premium ingredients.',
    price: 600,
    category: 'sweets',
    portionSize: '1kg',
    image: newImageDataUrl,
    isVeg: true,
    isAvailable: true,
    stockType: 'weight',
    availableStock: 30
  };

  // Add to local cache
  customItemsCache = [newItem, ...customItemsCache];
  triggerListeners(true);

  // Store in Firebase Firestore so it is fetched for all users
  try {
    const itemRef = doc(db, FIRESTORE_CUSTOM_COLLECTION, newId);
    await setDoc(itemRef, newItem);
  } catch (e) {
    console.warn('Firestore add note (local sync active):', e);
  }

  return buildCompositeMenu();
}

/**
 * 2. Admin uploads/changes an image for an existing or custom sweet:
 * - Overrides image for that specific sweet
 * - Other existing images in data.ts stay completely intact!
 */
export async function updateProductImageSync(
  itemId: string, 
  newImageDataUrl: string, 
  _currentItems: MenuItem[]
): Promise<MenuItem[]> {
  // If it's an admin-added custom item, update in customItemsCache & Firebase
  const isCustom = customItemsCache.some(i => i.id === itemId);
  if (isCustom) {
    customItemsCache = customItemsCache.map(i => i.id === itemId ? { ...i, image: newImageDataUrl } : i);
    try {
      const itemRef = doc(db, FIRESTORE_CUSTOM_COLLECTION, itemId);
      await setDoc(itemRef, { image: newImageDataUrl }, { merge: true });
    } catch (e) {}
  } else {
    // It's a base item from data.ts: record image override
    overridesCache.imageOverrides[itemId] = newImageDataUrl;
    try {
      const overridesRef = doc(db, 'store_settings', FIRESTORE_OVERRIDES_DOC);
      await setDoc(overridesRef, overridesCache, { merge: true });
    } catch (e) {}
  }

  triggerListeners(true);
  return buildCompositeMenu();
}

/**
 * 3. Sold Out Synchronization:
 * - Marks item as SOLD OUT or AVAILABLE across Admin & User Panels
 */
export async function toggleSoldOutSync(
  itemId: string, 
  isAvailable: boolean, 
  _currentItems: MenuItem[]
): Promise<MenuItem[]> {
  if (!isAvailable) {
    // Add to soldOutIds
    if (!overridesCache.soldOutIds.includes(itemId)) {
      overridesCache.soldOutIds = [...overridesCache.soldOutIds, itemId];
    }
  } else {
    // Remove from soldOutIds
    overridesCache.soldOutIds = overridesCache.soldOutIds.filter(id => id !== itemId);
  }

  triggerListeners(true);

  // Sync to Firebase
  try {
    const overridesRef = doc(db, 'store_settings', FIRESTORE_OVERRIDES_DOC);
    await setDoc(overridesRef, overridesCache, { merge: true });
  } catch (e) {
    console.warn('Firestore sold out update note:', e);
  }

  return buildCompositeMenu();
}

/**
 * 4. Delete Synchronization:
 * - If admin-added custom item: deletes from Firebase collection ('admin_custom_products')
 * - If base item: records deletion in overrides
 */
export async function deleteProductSync(
  itemId: string, 
  _currentItems: MenuItem[]
): Promise<MenuItem[]> {
  const isCustom = customItemsCache.some(i => i.id === itemId);

  if (isCustom) {
    customItemsCache = customItemsCache.filter(i => i.id !== itemId);
    try {
      const itemRef = doc(db, FIRESTORE_CUSTOM_COLLECTION, itemId);
      await deleteDoc(itemRef);
    } catch (e) {}
  } else {
    overridesCache.deletedBaseIds = [...overridesCache.deletedBaseIds, itemId];
    try {
      const overridesRef = doc(db, 'store_settings', FIRESTORE_OVERRIDES_DOC);
      await setDoc(overridesRef, overridesCache, { merge: true });
    } catch (e) {}
  }

  triggerListeners(true);
  return buildCompositeMenu();
}
