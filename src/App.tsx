import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import BestSweets from './components/BestSweets';
import AboutUs from './components/AboutUs';
import Menu from './components/Menu';
import Reviews from './components/Reviews';
import Contact from './components/Contact';
import Cart from './components/Cart';
import PaymentGateway from './components/PaymentGateway';
import Auth from './components/Auth';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';
import { CartItem, MenuItem, Review, User, Offer } from './types';
import { REVIEWS, MENU_ITEMS, getPriceForWeight, calculateDeliveryFee } from './data';
import { subscribeToMenuUpdates } from './lib/syncService';
import { isAdminEmail } from './lib/adminAuth';

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Dynamic Menu Items State
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    try {
      const stored = localStorage.getItem('ss_sweets_menu_items');
      if (stored) {
        let parsed = JSON.parse(stored);
        parsed = parsed.map((item: any) => {
          if (item.name === 'Rasgulla') {
            return { ...item, image: 'https://ik.imagekit.io/d2kpqgzni/7ad500a3-b505-41d4-be38-0f943ee74abe.png' };
          }
          if (item.name === 'Milk Cake') {
            return { ...item, image: 'https://ik.imagekit.io/d2kpqgzni/8f5548db-acf6-424d-bebf-e98ca1bdc292.png' };
          }
          if (item.name === 'Egg Sweet' || item.id === 'sweet-3') {
            return { ...item, image: 'https://ik.imagekit.io/d2kpqgzni/14df1b58-bb80-4009-941a-104d0dc08827.png' };
          }
          if (item.name === 'Gulab Jamun') {
            return { ...item, image: 'https://ik.imagekit.io/d2kpqgzni/35e7276b-b272-400c-8840-eb4cc0c4282b%20(1).png' };
          }
          if (item.name === 'Festive laddoos with almonds' || item.name.toLowerCase().includes('ladd') || item.id === 'sweet-5') {
            return { ...item, image: 'https://ik.imagekit.io/d2kpqgzni/5af83d19-c2a1-41db-a2db-0780f605debd.png' };
          }
          if (item.name === 'Pista Burfi') {
            return { ...item, image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.28.44%20AM.jpeg?updatedAt=1783047583419' };
          }
          if (item.name === 'Besan Burfi') {
            return { 
              ...item, 
              name: 'Dryfruit Burfi', 
              description: 'A premium, rich fudge packed with high-quality assorted dry fruits, pure desi ghee, and flavored with cardamom.',
              image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.18.04%20AM.jpeg?updatedAt=1783046961348' 
            };
          }
          if (item.name === 'Dryfruit Burfi') {
            return { 
              ...item, 
              image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.18.04%20AM.jpeg?updatedAt=1783046961348',
              description: 'A premium, rich fudge packed with high-quality assorted dry fruits, pure desi ghee, and flavored with cardamom.'
            };
          }
          if (item.id === 'halwa-9' || item.name.toLowerCase().includes('dodhal')) {
            return {
              ...item,
              id: 'halwa-9',
              name: 'Dodhal Halwa',
              category: 'halwa',
              price: 720,
              portionSize: '1kg',
              image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-10-08%20at%208.59.19%20PM.jpeg',
              description: 'A rich, decadent traditional sweet with a dense, grainy, chewy texture, prepared with slow-cooked milk solids, pure ghee, and garnished with crunchy roasted cashews and nuts.',
              isVeg: true
            };
          }
          if (item.id === 'burfi-5' || item.name.toLowerCase().includes('cherry') || item.name.toLowerCase().includes('coconut') || item.name.toLowerCase().includes('concount')) {
            return {
              ...item,
              id: 'burfi-5',
              name: 'Coconut Burfi',
              category: 'burfi',
              price: 720,
              portionSize: '1kg',
              image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.21.01%20AM.jpeg?updatedAt=1783047133597',
              description: 'Chewy and rich sweet dessert made of fresh grated coconut, dense milk solids, pure sugar, and a touch of cardamom.',
              isVeg: true
            };
          }
          if (item.id === 'burfi-4' || item.name.toLowerCase().includes('ajmeer')) {
            return {
              ...item,
              id: 'burfi-4',
              name: 'ajmeer Burfi',
              category: 'burfi',
              price: 720,
              portionSize: '1kg',
              image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.24.42%20AM.jpeg?updatedAt=1783047374260',
              description: 'Classic Ajmeri kalakand burfi prepared from slow-cooked caramelized milk solids, pure ghee, and a hint of cardamom.',
              isVeg: true
            };
          }
          return item;
        });

        // Ensure items are normalized with defaultItem details where matching
        const defaultItemMap = new Map(MENU_ITEMS.map(defaultItem => [defaultItem.id, defaultItem]));
        parsed = parsed.map((item: any) => {
          const defaultItem = defaultItemMap.get(item.id) || MENU_ITEMS.find(m => m.name.toLowerCase() === item.name.toLowerCase());
          if (defaultItem) {
            return {
              ...item,
              price: defaultItem.price,
              portionSize: defaultItem.portionSize
            };
          }
          return item;
        });

        // Strict deduplication by ID and Name to guarantee unique keys across all components
        const uniqueItemsById = new Map<string, MenuItem>();
        const seenNames = new Set<string>();

        for (const item of parsed) {
          const normName = (item.name || '').toLowerCase().trim();
          if (!uniqueItemsById.has(item.id) && !seenNames.has(normName)) {
            uniqueItemsById.set(item.id, item);
            seenNames.add(normName);
          }
        }

        // Add any missing default items from MENU_ITEMS
        for (const defaultItem of MENU_ITEMS) {
          const normName = defaultItem.name.toLowerCase().trim();
          if (!uniqueItemsById.has(defaultItem.id) && !seenNames.has(normName)) {
            uniqueItemsById.set(defaultItem.id, defaultItem);
            seenNames.add(normName);
          }
        }

        const deduplicated = Array.from(uniqueItemsById.values());
        localStorage.setItem('ss_sweets_menu_items', JSON.stringify(deduplicated));
        return deduplicated;
      }
      localStorage.setItem('ss_sweets_menu_items', JSON.stringify(MENU_ITEMS));
      return MENU_ITEMS;
    } catch {
      return MENU_ITEMS;
    }
  });

  // Dynamic Active Offers State
  const [offers, setOffers] = useState<Offer[]>(() => {
    const defaultOffers: Offer[] = [
      {
        id: 'offer-1',
        title: 'Special Damroot Halwa Deal',
        details: 'Order 500g of our premium Damroot Halwa and get a companion box of pure ghee Milk Cake absolutely free!',
        discountPercentage: 15,
        bannerImage: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
        startDate: '2026-07-01',
        endDate: '2026-08-31',
        isEnabled: true
      },
      {
        id: 'offer-2',
        title: 'Festival Sweets Combo Pack',
        details: '20% off on premium Assorted Platters containing Rasgulla, Kova Specialities and Ghee Halwa packs!',
        discountPercentage: 20,
        bannerImage: 'https://images.unsplash.com/photo-1605197586277-aa9c60e3ef8e?auto=format&fit=crop&w=600&q=80',
        startDate: '2026-07-01',
        endDate: '2026-07-15',
        isEnabled: true
      }
    ];
    try {
      const stored = localStorage.getItem('ss_sweets_offers');
      if (stored) {
        return JSON.parse(stored);
      }
      localStorage.setItem('ss_sweets_offers', JSON.stringify(defaultOffers));
      return defaultOffers;
    } catch {
      return defaultOffers;
    }
  });

  // Dynamic Registered Customers State
  const [registeredUsers, setRegisteredUsers] = useState<User[]>(() => {
    const defaults: User[] = [
      { id: 'user-1', name: 'Syed Ameer', email: 'ameersyed1226@gmail.com', phone: '+91 97894 05359', address: 'Opposite Nagore Dargah, Nagore - 611002', createdAt: '2026-07-01T01:45:00.000Z' }
    ];
    try {
      const stored = localStorage.getItem('ss_sweets_registered_users');
      if (stored) {
        return JSON.parse(stored);
      }
      localStorage.setItem('ss_sweets_registered_users', JSON.stringify(defaults));
      return defaults;
    } catch {
      return defaults;
    }
  });
  
  // Authentication State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem('ss_sweets_current_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  // If the logged-in user is an admin, immediately direct them to the Admin Deck instead of showing user profile
  useEffect(() => {
    if (currentUser && isAdminEmail(currentUser.email)) {
      localStorage.setItem('ss_sweets_admin_authenticated', 'true');
      window.location.href = '/?admin=true';
    }
  }, [currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('ss_sweets_current_user', JSON.stringify(user));

    // Restore any sweet the customer clicked before signing in
    const pendingItemRaw = localStorage.getItem('ss_sweets_pending_cart_item');
    if (pendingItemRaw) {
      try {
        const { item, selectedWeight } = JSON.parse(pendingItemRaw);
        localStorage.removeItem('ss_sweets_pending_cart_item');
        
        const weight = selectedWeight || '250g';
        const unitPrice = getPriceForWeight(item, weight);
        const cartKey = `${item.id}-${weight}`;

        setCart((prevCart) => {
          const existingItem = prevCart.find((ci) => 
            (ci.selectedWeight ? `${ci.menuItem.id}-${ci.selectedWeight}` : ci.menuItem.id) === cartKey ||
            (ci.menuItem.id === item.id && (ci.selectedWeight || '250g') === weight)
          );

          if (existingItem) {
            return prevCart.map((ci) => {
              const isMatch = (ci.selectedWeight ? `${ci.menuItem.id}-${ci.selectedWeight}` : ci.menuItem.id) === cartKey ||
                              (ci.menuItem.id === item.id && (ci.selectedWeight || '250g') === weight);
              return isMatch ? { ...ci, quantity: ci.quantity + 1 } : ci;
            });
          }

          return [
            ...prevCart,
            {
              menuItem: item,
              quantity: 1,
              selectedWeight: weight,
              pricePerUnit: unitPrice,
              notes: ''
            }
          ];
        });

        // Open cart drawer immediately so their order details are present!
        setIsCartOpen(true);
        setActiveSection('sweets-menu');
      } catch (e) {
        console.error('Failed to restore pending cart item:', e);
      }
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('ss_sweets_current_user');
    setActiveSection('home');
  };

  const handleUpdateProfile = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('ss_sweets_current_user', JSON.stringify(updatedUser));
  };
  
  // Checkout & Payment State
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  
  // Reviews State
  const [reviewsList, setReviewsList] = useState<Review[]>(REVIEWS);

  // Self-healing effect to migrate Nagore Palkova name to Nagoor Milk Kova in localStorage and state,
  // and also ensure all menu items have stockType and availableStock initialized!
  useEffect(() => {
    setMenuItems((prev) => {
      let changed = false;
      const updated = prev.map((item) => {
        let newItem = { ...item };
        if (item.name === 'Rasgulla' && item.image !== 'https://ik.imagekit.io/d2kpqgzni/7ad500a3-b505-41d4-be38-0f943ee74abe.png') {
          newItem.image = 'https://ik.imagekit.io/d2kpqgzni/7ad500a3-b505-41d4-be38-0f943ee74abe.png';
          changed = true;
        }
        if (item.name === 'Milk Cake' && item.image !== 'https://ik.imagekit.io/d2kpqgzni/8f5548db-acf6-424d-bebf-e98ca1bdc292.png') {
          newItem.image = 'https://ik.imagekit.io/d2kpqgzni/8f5548db-acf6-424d-bebf-e98ca1bdc292.png';
          changed = true;
        }
        if (item.name === 'Gulab Jamun' && item.image !== 'https://ik.imagekit.io/d2kpqgzni/35e7276b-b272-400c-8840-eb4cc0c4282b%20(1).png') {
          newItem.image = 'https://ik.imagekit.io/d2kpqgzni/35e7276b-b272-400c-8840-eb4cc0c4282b%20(1).png';
          changed = true;
        }
        if ((item.name === 'Festive laddoos with almonds' || item.name.toLowerCase().includes('ladd') || item.id === 'sweet-5') && item.image !== 'https://ik.imagekit.io/d2kpqgzni/5af83d19-c2a1-41db-a2db-0780f605debd.png') {
          newItem.image = 'https://ik.imagekit.io/d2kpqgzni/5af83d19-c2a1-41db-a2db-0780f605debd.png';
          changed = true;
        }
        if ((item.name === 'Milk Kova' || item.id === 'kova-1') && item.image !== 'https://ik.imagekit.io/d2kpqgzni/088f849d-472c-49d9-81f2-195018d21392.png') {
          newItem.image = 'https://ik.imagekit.io/d2kpqgzni/088f849d-472c-49d9-81f2-195018d21392.png';
          changed = true;
        }
        if ((item.name === 'Badamkova' || item.id === 'kova-3' || item.name.toLowerCase().includes('badam')) && item.image !== 'https://ik.imagekit.io/d2kpqgzni/ad87a8ba-6703-413e-a254-c95da6e107c0.png') {
          newItem.image = 'https://ik.imagekit.io/d2kpqgzni/ad87a8ba-6703-413e-a254-c95da6e107c0.png';
          changed = true;
        }
        if ((item.name === 'Dry Fruits Kova' || item.id === 'kova-4' || item.name.toLowerCase().includes('dry fruits kova')) && item.image !== 'https://ik.imagekit.io/d2kpqgzni/a72bc3d4-3707-411f-9b02-811a0e1c43b9.png') {
          newItem.image = 'https://ik.imagekit.io/d2kpqgzni/a72bc3d4-3707-411f-9b02-811a0e1c43b9.png';
          changed = true;
        }
        if ((item.name === 'Nagoor Milk Kova' || item.name === 'Nagore Palkova' || item.id === 'kova-2') && (item.image !== 'https://ik.imagekit.io/d2kpqgzni/09dabf42-1bc2-403a-b870-ea3d5f5fa2cf.png' || item.name !== 'Nagoor Milk Kova')) {
          newItem.name = 'Nagoor Milk Kova';
          newItem.image = 'https://ik.imagekit.io/d2kpqgzni/09dabf42-1bc2-403a-b870-ea3d5f5fa2cf.png';
          changed = true;
        }
        if (item.name === 'Besan Burfi') {
          newItem.name = 'Dryfruit Burfi';
          newItem.description = 'A premium, rich fudge packed with high-quality assorted dry fruits, pure desi ghee, and flavored with cardamom.';
          newItem.image = 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.18.04%20AM.jpeg?updatedAt=1783046961348';
          changed = true;
        }
        if (item.name === 'Dryfruit Burfi' && item.image !== 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.18.04%20AM.jpeg?updatedAt=1783046961348') {
          newItem.image = 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.18.04%20AM.jpeg?updatedAt=1783046961348';
          newItem.description = 'A premium, rich fudge packed with high-quality assorted dry fruits, pure desi ghee, and flavored with cardamom.';
          changed = true;
        }
        if (item.name === 'Pista Burfi' && item.image !== 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.28.44%20AM.jpeg?updatedAt=1783047583419') {
          newItem.image = 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.28.44%20AM.jpeg?updatedAt=1783047583419';
          changed = true;
        }
        if (item.name === 'Dryfruit Kova Burfi' && item.image !== 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.09.59%20AM.jpeg') {
          newItem.image = 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.09.59%20AM.jpeg';
          changed = true;
        }
        if ((item.id === 'burfi-4' || item.name.toLowerCase().includes('ajmeer')) && item.image !== 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.24.42%20AM.jpeg?updatedAt=1783047374260') {
          newItem.name = 'Ajmeer Burfi';
          newItem.image = 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.24.42%20AM.jpeg?updatedAt=1783047374260';
          changed = true;
        }
        if ((item.id === 'burfi-5' || item.name.toLowerCase().includes('coconut') || item.name.toLowerCase().includes('cherry')) && item.image !== 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.21.01%20AM.jpeg?updatedAt=1783047133597') {
          newItem.name = 'Coconut Burfi';
          newItem.image = 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.21.01%20AM.jpeg?updatedAt=1783047133597';
          changed = true;
        }
        if ((item.name === 'Egg Sweet' || item.id === 'sweet-3') && item.image !== 'https://ik.imagekit.io/d2kpqgzni/14df1b58-bb80-4009-941a-104d0dc08827.png') {
          newItem.image = 'https://ik.imagekit.io/d2kpqgzni/14df1b58-bb80-4009-941a-104d0dc08827.png';
          changed = true;
        }
        if (newItem.stockType === undefined) {
          const size = (newItem.portionSize || '').toLowerCase();
          if (size.includes('g') || size.includes('kg')) {
            newItem.stockType = 'weight';
            newItem.availableStock = 10; // default 10 kg
          } else {
            newItem.stockType = 'pieces';
            newItem.availableStock = 100; // default 100 pieces
          }
          newItem.isAvailable = newItem.isAvailable !== false; // ensure isAvailable exists
          changed = true;
        }
        return newItem;
      });
      if (changed) {
        try {
          localStorage.setItem('ss_sweets_menu_items', JSON.stringify(updated));
        } catch (e) {
          console.error('Failed to save migrated menu items:', e);
        }
      }
      return updated;
    });
  }, []);

  // Real-time synchronization with Admin Panel & Firebase
  useEffect(() => {
    const unsubscribe = subscribeToMenuUpdates((syncedItems) => {
      setMenuItems(syncedItems);
    });
    return () => unsubscribe();
  }, []);

  // Active section page router
  const [activeSection, setActiveSection] = useState('home');
  const [activeMenuCategory, setActiveMenuCategory] = useState<'sweets'>('sweets');

  const handlePageChange = (id: string) => {
    if (id === 'sweets-menu' || id === 'sweets' || id === 'kova' || id === 'halwa' || id === 'burfi') {
      setActiveSection('sweets-menu');
      setActiveMenuCategory('sweets');
    } else if (id === 'home') {
      setActiveSection('home');
    } else {
      setActiveSection(id);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleMenuTabChange = (tab: 'sweets') => {
    setActiveMenuCategory(tab);
    setActiveSection('sweets-menu');
  };

  // Cart operations with weight and quantity support
  const addToCart = (item: MenuItem, selectedWeight: string = '250g', quantityToAdd: number = 1): boolean => {
    if (!currentUser) {
      localStorage.setItem('ss_sweets_pending_cart_item', JSON.stringify({ item, selectedWeight }));
      alert(`Please Sign In / Register to add "${item.name} (${selectedWeight})" to your cart!`);
      handlePageChange('auth');
      return false;
    }

    const calculatedPrice = getPriceForWeight(item, selectedWeight);
    const cartKey = `${item.id}-${selectedWeight}`;
    const qty = Math.max(1, quantityToAdd);
    let success = true;

    setCart((prevCart) => {
      const existingItem = prevCart.find((ci) => 
        (ci.selectedWeight ? `${ci.menuItem.id}-${ci.selectedWeight}` : ci.menuItem.id) === cartKey ||
        (ci.menuItem.id === item.id && (ci.selectedWeight || '250g') === selectedWeight)
      );

      const existingQty = existingItem ? existingItem.quantity : 0;
      const proposedQty = existingQty + qty;

      if (existingItem) {
        return prevCart.map((ci) => {
          const isMatch = (ci.selectedWeight ? `${ci.menuItem.id}-${ci.selectedWeight}` : ci.menuItem.id) === cartKey ||
                          (ci.menuItem.id === item.id && (ci.selectedWeight || '250g') === selectedWeight);
          return isMatch ? { ...ci, quantity: proposedQty } : ci;
        });
      }

      return [
        ...prevCart,
        {
          menuItem: item,
          quantity: qty,
          selectedWeight,
          pricePerUnit: calculatedPrice,
          notes: ''
        }
      ];
    });

    return success;
  };

  const updateQuantity = (cartKeyOrId: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(cartKeyOrId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((ci) => {
        const itemKey = ci.selectedWeight ? `${ci.menuItem.id}-${ci.selectedWeight}` : ci.menuItem.id;
        const isMatch = itemKey === cartKeyOrId || ci.menuItem.id === cartKeyOrId;
        return isMatch ? { ...ci, quantity: newQty } : ci;
      })
    );
  };

  const removeFromCart = (cartKeyOrId: string) => {
    setCart((prevCart) =>
      prevCart.filter((ci) => {
        const itemKey = ci.selectedWeight ? `${ci.menuItem.id}-${ci.selectedWeight}` : ci.menuItem.id;
        return itemKey !== cartKeyOrId && ci.menuItem.id !== cartKeyOrId;
      })
    );
  };

  const updateNotes = (cartKeyOrId: string, notes: string) => {
    setCart((prevCart) =>
      prevCart.map((ci) => {
        const itemKey = ci.selectedWeight ? `${ci.menuItem.id}-${ci.selectedWeight}` : ci.menuItem.id;
        const isMatch = itemKey === cartKeyOrId || ci.menuItem.id === cartKeyOrId;
        return isMatch ? { ...ci, notes } : ci;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // Checkout handling
  const handleCheckoutInit = (method: 'delivery' | 'pickup', address: string) => {
    setDeliveryMethod(method);
    setDeliveryAddress(address);
    setIsCartOpen(false);
    setIsPaymentOpen(true);
  };

  // Add dynamically written reviews
  const handleAddReview = (newReview: Review) => {
    setReviewsList((prev) => [newReview, ...prev]);
  };

  const subtotal = cart.reduce((sum, item) => {
    const unitPrice = item.pricePerUnit !== undefined ? item.pricePerUnit : item.menuItem.price;
    return sum + (unitPrice * item.quantity);
  }, 0);
  const tax = 0; // GST removed as requested
  const deliveryFee = calculateDeliveryFee(cart, deliveryMethod);
  const totalAmount = subtotal + deliveryFee;

  return (
    <div className="bg-white text-ink min-h-screen selection:bg-accent selection:text-white font-sans pb-16 md:pb-0">
      {/* Central Header/Navigation */}
      <Navbar 
        cart={cart} 
        setIsCartOpen={setIsCartOpen} 
        scrollToSection={handlePageChange}
        activeSection={activeSection}
        currentUser={currentUser}
      />

      {/* Main Sections */}
      <main className="overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            {activeSection === 'home' && (
              <>
                <Hero scrollToSection={handlePageChange} />

                <BestSweets 
                  menuItems={menuItems}
                  addToCart={addToCart} 
                  setIsCartOpen={setIsCartOpen} 
                  scrollToSection={handlePageChange} 
                />
              </>
            )}
            {activeSection === 'about' && <AboutUs />}
            {activeSection === 'sweets-menu' && (
              <Menu 
                menuItems={menuItems}
                addToCart={addToCart} 
                cart={cart} 
                activeTab={activeMenuCategory} 
                setActiveTab={handleMenuTabChange}
              />
            )}
            {activeSection === 'reviews' && <Reviews reviews={reviewsList} onAddReview={handleAddReview} />}
            {activeSection === 'contact' && <Contact />}
            {activeSection === 'auth' && (
              <Auth 
                currentUser={currentUser} 
                onLogin={handleLogin} 
                onLogout={handleLogout} 
                onUpdateProfile={handleUpdateProfile}
                scrollToSection={handlePageChange}
                menuItems={menuItems}
                setMenuItems={setMenuItems}
                offers={offers}
                setOffers={setOffers}
                registeredUsers={registeredUsers}
                setRegisteredUsers={setRegisteredUsers}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Persistent Brand Footer */}
      <Footer scrollToSection={handlePageChange} />

      {/* Slide-out Shopping Cart */}
      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        updateQuantity={updateQuantity}
        removeFromCart={removeFromCart}
        updateNotes={updateNotes}
        onCheckout={handleCheckoutInit}
        currentUser={currentUser}
      />

      {/* Interactive Payment Gateway Secure Modal */}
      <PaymentGateway
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        totalAmount={totalAmount}
        cart={cart}
        deliveryMethod={deliveryMethod}
        deliveryAddress={deliveryAddress}
        clearCart={clearCart}
        menuItems={menuItems}
        setMenuItems={setMenuItems}
      />

      {/* App-like Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        activeSection={activeSection}
        scrollToSection={handlePageChange}
        cart={cart}
        setIsCartOpen={setIsCartOpen}
        currentUser={currentUser}
      />
    </div>
  );
}
