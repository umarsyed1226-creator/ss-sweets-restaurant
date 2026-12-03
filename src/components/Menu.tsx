import React, { useState, useEffect } from 'react';
import { Search, Sparkles, SlidersHorizontal, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MenuItem, CartItem } from '../types';
import { MENU_ITEMS, getPriceForWeight } from '../data';
import ProductCard from './ProductCard';
import WeightSelectionModal from './WeightSelectionModal';
import FloatingDecorations from './FloatingDecorations';

interface MenuProps {
  menuItems?: MenuItem[];
  addToCart: (item: MenuItem, selectedWeight?: string, quantity?: number) => boolean | void;
  cart: CartItem[];
  activeTab?: 'sweets';
  setActiveTab?: (tab: 'sweets') => void;
}

export default function Menu({
  menuItems,
  addToCart,
  cart,
  activeTab: externalActiveTab,
  setActiveTab: externalSetActiveTab,
}: MenuProps) {
  const [internalActiveTab, setInternalActiveTab] = useState<'sweets'>('sweets');
  const activeTab = externalActiveTab !== undefined ? externalActiveTab : internalActiveTab;
  const setActiveTab = externalSetActiveTab !== undefined ? externalSetActiveTab : setInternalActiveTab;

  const [searchQuery, setSearchQuery] = useState('');
  const [showOnlyBestSellers, setShowOnlyBestSellers] = useState(false);
  const [addedItemIds, setAddedItemIds] = useState<string[]>([]);
  const [subCategory, setSubCategory] = useState<string>('all');

  // Modal State for Weight Selection Popup
  const [modalItem, setModalItem] = useState<MenuItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync category when navigating from Home Page Sweet Collections
  useEffect(() => {
    const handleCategoryEvent = (e: any) => {
      const category = e.detail?.category || sessionStorage.getItem('selectedMenuCategory');
      if (category) {
        setSubCategory(category);
        setSearchQuery('');
        setShowOnlyBestSellers(false);
        sessionStorage.removeItem('selectedMenuCategory');
        const el = document.getElementById('sweets-menu');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('selectMenuCategory', handleCategoryEvent);
    const saved = sessionStorage.getItem('selectedMenuCategory');
    if (saved) {
      setSubCategory(saved);
      setSearchQuery('');
      setShowOnlyBestSellers(false);
      sessionStorage.removeItem('selectedMenuCategory');
      const el = document.getElementById('sweets-menu');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }

    return () => window.removeEventListener('selectMenuCategory', handleCategoryEvent);
  }, []);

  const activeItems = menuItems || MENU_ITEMS;

  // Dynamically compute unique categories from available items
  const uniqueCategories = Array.from(
    new Set(activeItems.map((item) => item.category.toLowerCase()))
  );
  const categoriesList = [
    { id: 'all', name: 'All Items' },
    ...(uniqueCategories.includes('halwa') ? [{ id: 'halwa', name: 'HALWA' }] : []),
    ...uniqueCategories
      .filter((cat) => cat !== 'halwa')
      .map((cat) => ({ id: cat, name: cat.toUpperCase() })),
  ];

  // Filter logic with deduplication protection
  const seenIds = new Set<string>();
  const filteredItems = activeItems.filter((item) => {
    if (seenIds.has(item.id)) return false;
    seenIds.add(item.id);

    let matchesCategory = false;
    if (subCategory === 'all') {
      matchesCategory = true;
    } else {
      matchesCategory = item.category.toLowerCase() === subCategory.toLowerCase();
    }

    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description &&
        item.description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesBestSellers = !showOnlyBestSellers || item.isBestSeller;
    return matchesCategory && matchesSearch && matchesBestSellers;
  });

  // Halwa displays first at the top of the menu!
  // Rasgulla, Milk Cake and other sweets display below Halwa.
  const displayItems = [...filteredItems].sort((a, b) => {
    if (subCategory === 'all' && !searchQuery) {
      const aIsHalwa = a.category.toLowerCase() === 'halwa';
      const bIsHalwa = b.category.toLowerCase() === 'halwa';
      if (aIsHalwa && !bIsHalwa) return -1;
      if (!aIsHalwa && bIsHalwa) return 1;
    }
    return 0;
  });

  const handleOpenWeightModal = (item: MenuItem) => {
    setModalItem(item);
    setIsModalOpen(true);
  };

  const handleConfirmAddToCart = (
    item: MenuItem,
    selectedWeight: string,
    quantity: number
  ) => {
    const success = addToCart(item, selectedWeight, quantity);
    if (success !== false) {
      // Trigger card added feedback
      setAddedItemIds((prev) => [...prev, item.id]);
      setTimeout(() => {
        setAddedItemIds((prev) => prev.filter((id) => id !== item.id));
      }, 1800);

      // Show beautiful success toast
      const toastText = `Added ${quantity > 1 ? `${quantity}× ` : ''}${item.name} (${selectedWeight}) to Cart!`;
      setToastMessage(toastText);
      setTimeout(() => {
        setToastMessage((current) => (current === toastText ? null : current));
      }, 3000);
    }
  };

  const getItemQuantityInCart = (itemId: string) => {
    return cart
      .filter((i) => i.menuItem.id === itemId)
      .reduce((total, i) => total + i.quantity, 0);
  };

  return (
    <section
      id="sweets-menu"
      className="pt-0 pb-16 sm:pb-24 bg-white border-t-2 border-ink text-ink relative overflow-hidden"
    >
      {/* Scroll target for menu links */}
      <div id="restaurant-menu" className="absolute -mt-24" />

      {/* Full Screen Edge-to-Edge Banner for Mobile & Desktop */}
      <div className="w-full relative overflow-hidden bg-[#FAF6F0] mb-6 sm:mb-8 shadow-sm border-b border-ink/10">
        <img
          src="https://ik.imagekit.io/d2kpqgzni/5b3e23a3-b447-4bd9-af54-f934f8d4012c.png"
          alt="SS Sweets Full Menu"
          referrerPolicy="no-referrer"
          className="w-full h-auto object-contain sm:object-cover select-none block"
          loading="eager"
        />
      </div>

      {/* Ambient Floating Cashews and Green Leaves Background Animation */}
      <FloatingDecorations />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Filter Controls (Sticky search + Tab bar for easy browsing) */}
        <div className="bg-warm-bg border border-ink/10 p-4 mb-10 sm:mb-12 flex flex-col gap-4 sticky top-20 z-20 shadow-md rounded-2xl backdrop-blur-md">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
            <div className="text-sm font-black uppercase tracking-wider text-ink/80 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-accent" />
              <span>Filter Items</span>
            </div>

            {/* Search and Filters */}
            <div className="flex w-full md:w-auto gap-3 items-center">
              {/* Search Box */}
              <div className="relative flex-grow md:flex-grow-0 md:w-72">
                <Search className="w-4 h-4 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sweet, kova, halwa, burfi..."
                  className="w-full bg-white border border-ink/10 py-2.5 pl-10 pr-4 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent rounded-full transition-all"
                />
              </div>

              {/* Bestseller Toggle */}
              <button
                type="button"
                onClick={() => setShowOnlyBestSellers(!showOnlyBestSellers)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-black uppercase tracking-wider border transition-all rounded-full cursor-pointer whitespace-nowrap ${
                  showOnlyBestSellers
                    ? 'bg-accent text-white border-transparent shadow-md shadow-accent/25'
                    : 'bg-white text-ink hover:bg-ink/5 border-ink/10'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Bestsellers Only</span>
              </button>
            </div>
          </div>

          {/* Subcategory Row */}
          <div className="border-t border-ink/5 pt-3 flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-black tracking-wider uppercase text-ink/40 mr-1">
              Categories:
            </span>
            {categoriesList.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSubCategory(sub.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer border ${
                  subCategory === sub.id
                    ? 'bg-ink text-white shadow-sm border-transparent'
                    : 'bg-white text-ink/70 hover:bg-ink/5 border-ink/10'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Grid - Using dynamic reusable ProductCard with staggered animation */}
        {displayItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {displayItems.map((item, idx) => (
              <ProductCard
                key={item.id}
                item={item}
                index={idx}
                qtyInCart={getItemQuantityInCart(item.id)}
                isAdded={addedItemIds.includes(item.id)}
                onOpenWeightModal={handleOpenWeightModal}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-warm-bg border border-ink/10 rounded-2xl max-w-xl mx-auto shadow-md">
            <p className="text-ink font-black uppercase mb-2">No menu items found</p>
            <p className="text-ink/60 text-xs font-medium">
              Try clearing search filters or matching other food categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTab('sweets');
                setSubCategory('all');
                setSearchQuery('');
                setShowOnlyBestSellers(false);
              }}
              className="mt-4 px-5 py-2.5 bg-accent text-white rounded-full text-xs font-black uppercase tracking-wider transition-all shadow-md hover:bg-accent/90 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Note on Catering */}
        <div className="mt-16 bg-card text-ink p-8 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-center gap-6 border border-ink/10">
          <div className="max-w-2xl text-left">
            <div className="flex items-center gap-2 text-accent font-black text-xs uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4" />
              <span>Premium Catering Services Available</span>
            </div>
            <h3 className="text-ink text-lg sm:text-xl font-black uppercase tracking-tight mb-2">
              Planning a family event, wedding, or festival feast?
            </h3>
            <p className="text-ink/80 text-xs sm:text-sm font-medium">
              We offer bespoke live sweet counters, gourmet halwa tasting stations, and custom
              burfi platter arrangements with strict hygiene certification. Get in touch with our
              manager directly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('contact');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="flex-shrink-0 px-6 py-3 bg-accent hover:bg-accent/90 text-white font-black text-xs sm:text-sm uppercase tracking-widest transition-all rounded-full shadow-lg shadow-accent/20 cursor-pointer"
          >
            Inquire Catering
          </button>
        </div>
      </div>

      {/* Reusable Weight Selection Modal / Bottom Sheet */}
      <WeightSelectionModal
        item={modalItem}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setModalItem(null);
        }}
        onConfirm={handleConfirmAddToCart}
      />

      {/* Floating Success Toast Message */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-ink text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-3 border border-white/20 backdrop-blur-md"
          >
            <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </div>
            <span className="text-xs sm:text-sm font-bold tracking-tight">
              {toastMessage}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
