import React, { useState, useRef } from 'react';
import { Sparkles, X, ChevronLeft, ChevronRight, ShoppingBag, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MENU_ITEMS, WEIGHT_OPTIONS, getPriceForWeight } from '../data';
import { MenuItem } from '../types';
import WeightSelectionModal from './WeightSelectionModal';

interface BestSweetsProps {
  menuItems?: MenuItem[];
  addToCart: (item: MenuItem, selectedWeight?: string, quantity?: number) => boolean | void;
  setIsCartOpen: (open: boolean) => void;
  scrollToSection: (id: string) => void;
}

export default function BestSweets({ menuItems, addToCart, setIsCartOpen, scrollToSection }: BestSweetsProps) {
  const [sliderOpen, setSliderOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [selectedWeight, setSelectedWeight] = useState<string>('1kg');

  // Modal State for Halwa Quick Weight Selection
  const [modalItem, setModalItem] = useState<MenuItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // References for manual horizontal scrolling (no automatic scroll)
  const collectionsRowRef = useRef<HTMLDivElement | null>(null);
  const halwaRowRef = useRef<HTMLDivElement | null>(null);
  const burfiRowRef = useRef<HTMLDivElement | null>(null);
  const kovaRowRef = useRef<HTMLDivElement | null>(null);

  const scrollCollections = (direction: 'left' | 'right') => {
    if (collectionsRowRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      collectionsRowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const scrollHalwa = (direction: 'left' | 'right') => {
    if (halwaRowRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      halwaRowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const scrollBurfi = (direction: 'left' | 'right') => {
    if (burfiRowRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      burfiRowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const scrollKova = (direction: 'left' | 'right') => {
    if (kovaRowRef.current) {
      const scrollAmount = direction === 'left' ? -320 : 320;
      kovaRowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Retrieve the requested sweets dynamically from the central menu list
  const activeItems = menuItems || MENU_ITEMS;

  // Dynamic list of all authentic Halwa varieties for the home page scrolling showcase
  const halwaItems = activeItems.filter(
    (item) =>
      item.category.toLowerCase() === 'halwa' ||
      item.name.toLowerCase().includes('halwa')
  );

  // Dynamic list of all authentic Burfi varieties for the home page scrolling showcase
  const burfiItems = activeItems.filter(
    (item) =>
      item.category.toLowerCase() === 'burfi' ||
      item.name.toLowerCase().includes('burfi')
  );

  // Dynamic list of all authentic Kova varieties for the home page scrolling showcase
  const kovaItems = activeItems.filter(
    (item) =>
      item.category.toLowerCase() === 'kova' ||
      item.name.toLowerCase().includes('kova')
  );

  const handleConfirmAddToCart = (
    item: MenuItem,
    chosenWeight: string,
    quantity: number
  ) => {
    const success = addToCart(item, chosenWeight, quantity);
    if (success !== false) {
      const toastText = `Added ${quantity > 1 ? `${quantity}× ` : ''}${item.name} (${chosenWeight}) to Cart!`;
      setToastMessage(toastText);
      setTimeout(() => {
        setToastMessage((current) => (current === toastText ? null : current));
      }, 3000);
    }
  };

  // Resolve the 4 specific sweets in order: Rasgulla, Milk Kova, Gulab Jamun, Nagoor Milk Kova
  const getSweet = (name: string, fallbackNames: string[] = []) => {
    let found = activeItems.find(item => item.name.toLowerCase() === name.toLowerCase());
    if (!found) {
      for (const fallback of fallbackNames) {
        found = activeItems.find(item => item.name.toLowerCase() === fallback.toLowerCase());
        if (found) break;
      }
    }
    return found;
  };

  const rasgulla = getSweet('Rasgulla');
  const milkKova = getSweet('Milk Kova');
  const gulabJamun = getSweet('Gulab Jamun');
  const nagoorKova = getSweet('Nagoor Milk Kova', ['Nagore Palkova', 'Nagore Milk Kova']);

  const bestSweets: MenuItem[] = [];
  if (rasgulla) {
    bestSweets.push({
      ...rasgulla,
      image: 'https://ik.imagekit.io/d2kpqgzni/7ad500a3-b505-41d4-be38-0f943ee74abe.png',
      video: 'https://ik.imagekit.io/72dmudtmj/add_nutes_and_Width_px_He.mp4',
      gallery: [
        { type: 'video', url: 'https://ik.imagekit.io/72dmudtmj/add_nutes_and_Width_px_He.mp4' },
        { type: 'image', url: 'https://ik.imagekit.io/d2kpqgzni/7ad500a3-b505-41d4-be38-0f943ee74abe.png' }
      ]
    });
  }
  if (milkKova) {
    bestSweets.push({
      ...milkKova,
      image: 'https://ik.imagekit.io/d2kpqgzni/088f849d-472c-49d9-81f2-195018d21392.png',
      video: 'https://ik.imagekit.io/72dmudtmj/I_can_help_create_that_but_I.mp4',
      gallery: [
        { type: 'video', url: 'https://ik.imagekit.io/72dmudtmj/I_can_help_create_that_but_I.mp4' },
        { type: 'image', url: 'https://ik.imagekit.io/d2kpqgzni/088f849d-472c-49d9-81f2-195018d21392.png' }
      ]
    });
  }
  if (gulabJamun) {
    bestSweets.push({
      ...gulabJamun,
      image: 'https://ik.imagekit.io/d2kpqgzni/35e7276b-b272-400c-8840-eb4cc0c4282b%20(1).png',
      video: 'https://ik.imagekit.io/72dmudtmj/video_size_Width_px_Heigh.mp4',
      gallery: [
        { type: 'video', url: 'https://ik.imagekit.io/72dmudtmj/video_size_Width_px_Heigh.mp4' },
        { type: 'image', url: 'https://ik.imagekit.io/d2kpqgzni/35e7276b-b272-400c-8840-eb4cc0c4282b%20(1).png' }
      ]
    });
  }
  if (nagoorKova) {
    bestSweets.push({
      ...nagoorKova,
      name: 'Nagoor Milk Kova',
      image: 'https://ik.imagekit.io/d2kpqgzni/09dabf42-1bc2-403a-b870-ea3d5f5fa2cf.png',
      video: 'https://ik.imagekit.io/72dmudtmj/%E0%AE%86%E0%AE%AE%E0%AF%8D_Gemini_Veo_%E0%AE%95%E0%AF%8D%E0%AE%95%E0%AF%81_cinemat.mp4',
      gallery: [
        { type: 'video', url: 'https://ik.imagekit.io/72dmudtmj/%E0%AE%86%E0%AE%AE%E0%AF%8D_Gemini_Veo_%E0%AE%95%E0%AF%8D%E0%AE%95%E0%AF%81_cinemat.mp4' },
        { type: 'image', url: 'https://ik.imagekit.io/d2kpqgzni/09dabf42-1bc2-403a-b870-ea3d5f5fa2cf.png' }
      ]
    });
  } else {
    // Elegant fallback placeholder in case it was fully deleted
    bestSweets.push({
      id: 'custom-nagoor-kova',
      name: 'Nagoor Milk Kova',
      description: 'Rich, caramelized traditional milk sweet cooked slowly.',
      price: 180,
      image: 'https://ik.imagekit.io/d2kpqgzni/09dabf42-1bc2-403a-b870-ea3d5f5fa2cf.png',
      category: 'kova',
      isVeg: true,
      portionSize: '250g'
    });
  }

  const openSlider = (index: number) => {
    setCurrentIndex(index);
    setCurrentMediaIndex(0);
    setSliderOpen(true);
  };

  const closeSlider = () => {
    setSliderOpen(false);
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % bestSweets.length);
    setCurrentMediaIndex(0);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + bestSweets.length) % bestSweets.length);
    setCurrentMediaIndex(0);
  };

  return (
    <section className="pt-24 pb-0 bg-[#FAF2E4] border-t border-[#E8DBC5] relative overflow-hidden" id="best-sweets-collection">
      {/* Decorative background vectors */}
      <div className="absolute top-1/2 left-0 w-80 h-80 bg-accent/5 rounded-full blur-3xl -z-10 -translate-y-1/2 pointer-events-none"></div>
      <div className="absolute right-0 top-10 w-96 h-96 bg-accent/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-ink uppercase mt-4 mb-2">
            The Best Sweets Collection
          </h2>
          <div className="w-16 h-1 bg-accent mx-auto rounded-full mt-4"></div>
          <p className="text-ink/65 text-xs sm:text-sm max-w-xl mx-auto mt-4 font-serif italic">
            Slow-cooked using ancestral recipes and premium organic ingredients. Savor the authentic, decadent textures of our highest-voted signature creations.
          </p>
        </div>

        {/* The Best Sweets Collection - Circular Row-Wise Showcase (Matching User Reference Design, No Automatic Scroll) */}
        <div className="relative max-w-6xl mx-auto px-2">
          {/* Left Arrow Button */}
          <button
            type="button"
            onClick={() => scrollCollections('left')}
            aria-label="Previous Collection"
            className="hidden md:flex absolute -left-4 lg:-left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white text-ink shadow-xl border border-ink/10 items-center justify-center hover:bg-warm-bg hover:scale-110 active:scale-95 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
          </button>

          {/* Right Arrow Button (Matching user screenshot) */}
          <button
            type="button"
            onClick={() => scrollCollections('right')}
            aria-label="Next Collection"
            className="absolute -right-2 sm:-right-4 lg:-right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white text-ink shadow-2xl border border-ink/10 flex items-center justify-center hover:bg-warm-bg hover:scale-110 active:scale-95 transition-all cursor-pointer"
          >
            <ChevronRight className="w-6 h-6 stroke-[2.5]" />
          </button>

          {/* Horizontal Row of Circles */}
          <div
            ref={collectionsRowRef}
            className="flex items-center justify-start md:justify-center gap-5 sm:gap-7 lg:gap-9 overflow-x-auto no-scrollbar scroll-smooth py-6 px-3 select-none"
          >
            {[
              {
                id: 'halwa',
                name: 'Halwa',
                category: 'halwa',
                image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-06-30%20at%204.24.13%20PM%20(1).jpeg',
              },
              {
                id: 'kova-sweets',
                name: 'Kova Sweets',
                category: 'kova',
                image: 'https://ik.imagekit.io/d2kpqgzni/8f5548db-acf6-424d-bebf-e98ca1bdc292.png',
              },
              {
                id: 'burfi-sweets',
                name: 'Burfi Sweets',
                category: 'burfi',
                image: 'https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-03%20at%208.18.04%20AM.jpeg?updatedAt=1783046961348',
              },
              {
                id: 'laddu',
                name: 'Laddu',
                category: 'sweets',
                image: 'https://ik.imagekit.io/d2kpqgzni/5af83d19-c2a1-41db-a2db-0780f605debd.png',
              },
            ].map((collection, index) => {
              return (
                <motion.div
                  key={collection.id}
                  initial={{ opacity: 0, scale: 0.85 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ duration: 0.5, delay: index * 0.1, ease: 'easeOut' }}
                  onClick={() => {
                    sessionStorage.setItem('selectedMenuCategory', collection.category);
                    window.dispatchEvent(new CustomEvent('selectMenuCategory', { detail: { category: collection.category } }));
                    setIsCartOpen(false);
                    scrollToSection('sweets-menu');
                  }}
                  className="group relative flex-shrink-0 cursor-pointer"
                >
                  {/* Perfect Circle Frame */}
                  <div className="w-44 h-44 sm:w-52 sm:h-52 md:w-60 md:h-60 lg:w-68 lg:h-68 rounded-full overflow-hidden relative shadow-xl border-4 sm:border-[5px] border-white bg-warm-bg transition-all duration-500 group-hover:scale-105 group-hover:shadow-[0_20px_40px_rgba(255,92,0,0.25)] group-hover:border-accent">
                    {/* Sweet Image filling the entire circle */}
                    <img
                      src={collection.image}
                      alt={collection.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-112"
                      loading="lazy"
                    />

                    {/* Dark gradient overlay matching reference design */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/30 to-black/40 group-hover:from-black/75 group-hover:via-black/35 transition-all duration-300" />

                    {/* Centered Collection Title in Elegant Serif Font */}
                    <div className="absolute inset-0 flex items-center justify-center p-3 sm:p-4 text-center pointer-events-none">
                      <span className="font-serif text-white font-medium text-base sm:text-xl md:text-2xl lg:text-[26px] tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] leading-snug select-none max-w-[85%]">
                        {collection.name}
                      </span>
                    </div>

                    {/* Subtle Hover Pulse Indicator */}
                    <div className="absolute inset-0 rounded-full border-2 border-white/0 group-hover:border-white/40 transition-all pointer-events-none" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Menu shortcut button below cards */}
        <div className="text-center mt-16 animate-fade-in">
          <p className="text-xs text-ink/50 font-serif italic mb-4">
            Hungry for more? Explore our entire menu including savouries, gift packs, and festival boxes.
          </p>
          <button
            onClick={() => {
              setIsCartOpen(false);
              scrollToSection('sweets-menu');
            }}
            className="inline-flex items-center gap-2 px-6 py-3 bg-ink hover:bg-ink/90 text-white text-xs font-black tracking-widest uppercase rounded-full transition-all cursor-pointer shadow-md hover:shadow-lg hover:shadow-ink/20"
          >
            Explore Menu
          </button>
        </div>
      </div>

      {/* Varieties Showcase - True Full Screen Edge-to-Edge Sandal Background for Halwa, Burfi & Kova */}
      {(halwaItems.length > 0 || burfiItems.length > 0 || kovaItems.length > 0) && (
        <div className="w-full bg-[#FAF2E4] pt-2 sm:pt-10 pb-24 sm:pb-32 mt-6 sm:mt-12 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Varieties of Halwa Available */}
            {halwaItems.length > 0 && (
              <div>
                <div className="text-left mb-6 sm:mb-8 max-w-2xl">
                  {/* ONLY on Mobile Screen: Varieties of Halwa Poster Full Screen Width */}
                  <div className="block sm:hidden mt-0 mb-2 -mx-4">
                    <img
                      src="https://ik.imagekit.io/uhvz7b1ed/18949626-1620-4d65-9deb-d2c4f5ccd27a.png"
                      alt="Varieties of Halwa"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto object-contain select-none block"
                      loading="eager"
                    />
                  </div>

                  {/* Desktop / Laptop Screen (sm and above) */}
                  <div className="hidden sm:block my-3">
                    <img
                      src="https://ik.imagekit.io/uhvz7b1ed/18949626-1620-4d65-9deb-d2c4f5ccd27a.png"
                      alt="Varieties of Halwa"
                      referrerPolicy="no-referrer"
                      className="w-72 md:w-80 lg:w-96 h-auto rounded-2xl shadow-sm border border-amber-500/20 object-contain hover:shadow-lg transition-shadow duration-300"
                    />
                  </div>

                  <p className="text-xs text-ink/65 font-medium mt-2 px-4 sm:px-0">
                    Slow-cooked with pure milk fats, raw sugar & roasted nuts.
                  </p>
                </div>

                {/* Row-wise Manual Scrollable Strip from Left Corner */}
                <div className="relative w-full">
                  {/* Left Arrow Button */}
                  <button
                    type="button"
                    onClick={() => scrollHalwa('left')}
                    aria-label="Previous Halwa"
                    className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white text-ink shadow-lg border border-ink/10 items-center justify-center hover:bg-warm-bg hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
                  </button>

                  {/* Right Arrow Button */}
                  <button
                    type="button"
                    onClick={() => scrollHalwa('right')}
                    aria-label="Next Halwa"
                    className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white text-ink shadow-lg border border-ink/10 items-center justify-center hover:bg-warm-bg hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5 stroke-[2.5]" />
                  </button>

                  <div
                    ref={halwaRowRef}
                    className="flex gap-4 sm:gap-6 py-4 px-1 overflow-x-auto no-scrollbar scroll-smooth select-none justify-start"
                  >
                    {halwaItems.map((item, idx) => {
                      const basePrice = getPriceForWeight(item, '250g');
                      return (
                        <div
                          key={`halwa-home-scroll-${item.id}-${idx}`}
                          onClick={() => {
                            setPreviewImage(item.image);
                          }}
                          className="group relative flex-shrink-0 w-52 sm:w-60 bg-white rounded-2xl border border-ink/10 overflow-hidden shadow-sm hover:shadow-xl hover:border-accent/40 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
                        >
                          <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-warm-bg">
                            <img
                              src={item.image}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                              loading="lazy"
                            />
                            <div className="absolute top-2.5 left-2.5 bg-ink/90 backdrop-blur-md text-white text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full shadow-xs">
                              Pure Ghee
                            </div>
                            {item.isVeg && (
                              <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-xs bg-white border border-emerald-600 flex items-center justify-center shadow-xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                              </span>
                            )}
                            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex items-end justify-between">
                              <h4 className="text-xs sm:text-sm font-black uppercase text-white tracking-tight truncate drop-shadow-md">
                                {item.name}
                              </h4>
                              <span className="bg-white/95 backdrop-blur-md text-accent text-[10px] sm:text-[11px] font-black font-mono px-2 py-0.5 rounded-md shadow-xs ml-2 flex-shrink-0">
                                From ₹{basePrice}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Varieties of Burfi Available */}
            {burfiItems.length > 0 && (
              <div className="mt-6 sm:mt-8">
                <div className="text-left mb-6 sm:mb-8 max-w-2xl">
                  {/* ONLY on Mobile Screen: Varieties of Burfi Poster Full Screen Width */}
                  <div className="block sm:hidden my-2 -mx-4">
                    <img
                      src="https://ik.imagekit.io/uhvz7b1ed/a4e35669-d2aa-47b2-9880-a4e65d881344.png"
                      alt="Varieties of Burfi"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto object-contain select-none block"
                      loading="eager"
                    />
                  </div>

                  {/* Desktop / Laptop Screen (sm and above) */}
                  <div className="hidden sm:block my-3">
                    <img
                      src="https://ik.imagekit.io/uhvz7b1ed/a4e35669-d2aa-47b2-9880-a4e65d881344.png"
                      alt="Varieties of Burfi"
                      referrerPolicy="no-referrer"
                      className="w-72 md:w-80 lg:w-96 h-auto rounded-2xl shadow-sm border border-amber-500/20 object-contain hover:shadow-lg transition-shadow duration-300"
                    />
                  </div>

                  <p className="text-xs text-ink/65 font-medium mt-2 px-4 sm:px-0">
                    Handcrafted with pure kova, rich dry fruits, pistachio & organic cardamom.
                  </p>
                </div>

                {/* Row-wise Manual Scrollable Strip from Left Corner */}
                <div className="relative w-full">
                  {/* Left Arrow Button */}
                  <button
                    type="button"
                    onClick={() => scrollBurfi('left')}
                    aria-label="Previous Burfi"
                    className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white text-ink shadow-lg border border-ink/10 items-center justify-center hover:bg-warm-bg hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
                  </button>

                  {/* Right Arrow Button */}
                  <button
                    type="button"
                    onClick={() => scrollBurfi('right')}
                    aria-label="Next Burfi"
                    className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white text-ink shadow-lg border border-ink/10 items-center justify-center hover:bg-warm-bg hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5 stroke-[2.5]" />
                  </button>

                  <div
                    ref={burfiRowRef}
                    className="flex gap-4 sm:gap-6 py-4 px-1 overflow-x-auto no-scrollbar scroll-smooth select-none justify-start"
                  >
                    {burfiItems.map((item, idx) => {
                      const basePrice = getPriceForWeight(item, '250g');
                      return (
                        <div
                          key={`burfi-home-scroll-${item.id}-${idx}`}
                          onClick={() => {
                            setPreviewImage(item.image);
                          }}
                          className="group relative flex-shrink-0 w-52 sm:w-60 bg-white rounded-2xl border border-ink/10 overflow-hidden shadow-sm hover:shadow-xl hover:border-accent/40 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
                        >
                          <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-warm-bg">
                            <img
                              src={item.image}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                              loading="lazy"
                            />
                            <div className="absolute top-2.5 left-2.5 bg-ink/90 backdrop-blur-md text-white text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full shadow-xs">
                              Pure Kova
                            </div>
                            {item.isVeg && (
                              <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-xs bg-white border border-emerald-600 flex items-center justify-center shadow-xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                              </span>
                            )}
                            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex items-end justify-between">
                              <h4 className="text-xs sm:text-sm font-black uppercase text-white tracking-tight truncate drop-shadow-md">
                                {item.name}
                              </h4>
                              <span className="bg-white/95 backdrop-blur-md text-accent text-[10px] sm:text-[11px] font-black font-mono px-2 py-0.5 rounded-md shadow-xs ml-2 flex-shrink-0">
                                From ₹{basePrice}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Varieties of Kova Available */}
            {kovaItems.length > 0 && (
              <div className="mt-6 sm:mt-8">
                <div className="text-left mb-6 sm:mb-8 max-w-2xl">
                  {/* ONLY on Mobile Screen: Varieties of Kova Poster Full Screen Width */}
                  <div className="block sm:hidden my-2 -mx-4">
                    <img
                      src="https://ik.imagekit.io/uhvz7b1ed/5b380a90-f181-4e99-a6af-79d5547c7df1.png"
                      alt="Varieties of Kova"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto object-contain select-none block"
                      loading="eager"
                    />
                  </div>

                  {/* Desktop / Laptop Screen (sm and above) */}
                  <div className="hidden sm:block my-3">
                    <img
                      src="https://ik.imagekit.io/uhvz7b1ed/5b380a90-f181-4e99-a6af-79d5547c7df1.png"
                      alt="Varieties of Kova"
                      referrerPolicy="no-referrer"
                      className="w-72 md:w-80 lg:w-96 h-auto rounded-2xl shadow-sm border border-amber-500/20 object-contain hover:shadow-lg transition-shadow duration-300"
                    />
                  </div>

                  <p className="text-xs text-ink/65 font-medium mt-2 px-4 sm:px-0">
                    Handcrafted traditional milk kova, slow-cooked to caramelized perfection.
                  </p>
                </div>

                {/* Row-wise Manual Scrollable Strip from Left Corner */}
                <div className="relative w-full">
                  {/* Left Arrow Button */}
                  <button
                    type="button"
                    onClick={() => scrollKova('left')}
                    aria-label="Previous Kova"
                    className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white text-ink shadow-lg border border-ink/10 items-center justify-center hover:bg-warm-bg hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
                  </button>

                  {/* Right Arrow Button */}
                  <button
                    type="button"
                    onClick={() => scrollKova('right')}
                    aria-label="Next Kova"
                    className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white text-ink shadow-lg border border-ink/10 items-center justify-center hover:bg-warm-bg hover:scale-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5 stroke-[2.5]" />
                  </button>

                  <div
                    ref={kovaRowRef}
                    className="flex gap-4 sm:gap-6 py-4 px-1 overflow-x-auto no-scrollbar scroll-smooth select-none justify-start"
                  >
                    {kovaItems.map((item, idx) => {
                      const basePrice = getPriceForWeight(item, '250g');
                      return (
                        <div
                          key={`kova-home-scroll-${item.id}-${idx}`}
                          onClick={() => {
                            setPreviewImage(item.image);
                          }}
                          className="group relative flex-shrink-0 w-52 sm:w-60 bg-white rounded-2xl border border-ink/10 overflow-hidden shadow-sm hover:shadow-xl hover:border-accent/40 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
                        >
                          <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-warm-bg">
                            <img
                              src={item.image}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                              loading="lazy"
                            />
                            <div className="absolute top-2.5 left-2.5 bg-ink/90 backdrop-blur-md text-white text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full shadow-xs">
                              Pure Milk Kova
                            </div>
                            {item.isVeg && (
                              <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-xs bg-white border border-emerald-600 flex items-center justify-center shadow-xs">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                              </span>
                            )}
                            <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex items-end justify-between">
                              <h4 className="text-xs sm:text-sm font-black uppercase text-white tracking-tight truncate drop-shadow-md">
                                {item.name}
                              </h4>
                              <span className="bg-white/95 backdrop-blur-md text-accent text-[10px] sm:text-[11px] font-black font-mono px-2 py-0.5 rounded-md shadow-xs ml-2 flex-shrink-0">
                                From ₹{basePrice}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen Slider Modal (Disabled as requested) */}
      <AnimatePresence>
        {false && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4 sm:p-8"
          >
            {/* Close Button */}
            <button
              onClick={closeSlider}
              className="absolute top-6 right-6 z-50 p-2 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-all"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Slider Content */}
            <div className="relative w-full max-w-5xl h-full max-h-[80vh] flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16">
              
              {/* Left/Prev Arrow */}
              <button
                onClick={(e) => { e.stopPropagation(); prevSlide(); }}
                className="absolute left-0 md:-left-12 top-1/2 -translate-y-1/2 z-50 p-3 text-white/70 hover:text-white bg-white/5 hover:bg-white/20 rounded-full transition-all backdrop-blur-sm"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>

              {/* Image / Video Area */}
              <motion.div
                key={`media-${currentIndex}-${currentMediaIndex}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="w-full md:w-1/2 h-[50vh] md:h-[70vh] relative flex items-center justify-center group/media"
              >
                {(() => {
                  const item = bestSweets[currentIndex];
                  const hasGallery = item.gallery && item.gallery.length > 0;
                  const media = hasGallery 
                    ? item.gallery![currentMediaIndex] 
                    : { type: item.video ? 'video' : 'image', url: item.video || item.image };

                  return (
                    <>
                      {media.type === 'video' ? (
                        <video
                          src={media.url}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-contain filter drop-shadow-2xl"
                        />
                      ) : (
                        <img
                          src={media.url}
                          alt={item.name}
                          className="w-full h-full object-contain filter drop-shadow-2xl"
                          referrerPolicy="no-referrer"
                        />
                      )}

                      {hasGallery && item.gallery!.length > 1 && (
                        <>
                          <button
                            onClick={(e) => { e.stopPropagation(); setCurrentMediaIndex(prev => (prev - 1 + item.gallery!.length) % item.gallery!.length); }}
                            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full opacity-0 group-hover/media:opacity-100 transition-all z-10"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); setCurrentMediaIndex(prev => (prev + 1) % item.gallery!.length); }}
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full opacity-0 group-hover/media:opacity-100 transition-all z-10"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                            {item.gallery!.map((_, idx) => (
                              <button
                                key={idx}
                                onClick={(e) => { e.stopPropagation(); setCurrentMediaIndex(idx); }}
                                className={`w-2 h-2 rounded-full transition-colors ${idx === currentMediaIndex ? 'bg-accent' : 'bg-white/50 hover:bg-white/80'}`}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </>
                  );
                })()}
              </motion.div>

              {/* Text/Details Area */}
              <motion.div
                key={`text-${currentIndex}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
                className="w-full md:w-1/2 flex flex-col items-center md:items-start text-center md:text-left text-white"
              >
                <span className="text-accent text-xs font-black tracking-widest uppercase mb-4">
                  Signature Collection
                </span>
                <h3 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">
                  {bestSweets[currentIndex].name}
                </h3>
                <p className="text-white/70 font-serif italic text-lg md:text-xl mb-8 max-w-md">
                  {bestSweets[currentIndex].description}
                </p>
                {/* Weight selector */}
                <div className="w-full max-w-sm mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-white/60 text-xs uppercase tracking-widest font-black">
                      Select Weight:
                    </span>
                    <span className="text-accent text-xs font-mono font-black bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                      {selectedWeight}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {WEIGHT_OPTIONS.map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setSelectedWeight(w)}
                        className={`py-2 px-1 text-xs font-black rounded-xl border transition-all text-center cursor-pointer ${
                          selectedWeight === w
                            ? 'bg-accent text-white border-accent shadow-lg shadow-accent/30 scale-105'
                            : 'bg-white/10 hover:bg-white/20 text-white/90 border-white/10'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>

                {(() => {
                  const calculatedPrice = getPriceForWeight(bestSweets[currentIndex], selectedWeight);
                  return (
                    <div className="flex items-center gap-6 mb-8">
                      <div className="flex flex-col">
                        <span className="text-white/50 text-xs uppercase tracking-widest">
                          Price ({selectedWeight})
                        </span>
                        <span className="text-3xl font-black text-accent font-mono">
                          ₹{calculatedPrice}
                        </span>
                      </div>
                      <div className="w-px h-12 bg-white/20"></div>
                      <div className="flex flex-col">
                        <span className="text-white/50 text-xs uppercase tracking-widest">Selected</span>
                        <span className="text-xl font-medium text-white">{selectedWeight}</span>
                      </div>
                    </div>
                  );
                })()}
                
                <button
                  disabled={bestSweets[currentIndex].isAvailable === false}
                  onClick={() => {
                    const success = addToCart(bestSweets[currentIndex], selectedWeight);
                    if (success !== false) {
                      closeSlider();
                      setIsCartOpen(true);
                    }
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-8 py-4 text-white font-black tracking-widest uppercase text-sm rounded-full transition-all shadow-lg ${
                    bestSweets[currentIndex].isAvailable === false
                      ? 'bg-stone-500 text-stone-300 cursor-not-allowed shadow-none'
                      : 'bg-accent hover:bg-accent/90 shadow-accent/20 hover:scale-105 active:scale-95 cursor-pointer'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" /> 
                  <span>{bestSweets[currentIndex].isAvailable === false ? 'Sold Out' : 'Add to Order'}</span>
                </button>
              </motion.div>

              {/* Right/Next Arrow */}
              <button
                onClick={(e) => { e.stopPropagation(); nextSlide(); }}
                className="absolute right-0 md:-right-12 top-1/2 -translate-y-1/2 z-50 p-3 text-white/70 hover:text-white bg-white/5 hover:bg-white/20 rounded-full transition-all backdrop-blur-sm"
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </div>
            
            {/* Dots Indicator */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3">
              {bestSweets.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${idx === currentIndex ? 'bg-accent w-8' : 'bg-white/30 hover:bg-white/50'}`}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reusable Weight Selection Modal for Home Page Halwa Strip */}
      <WeightSelectionModal
        item={modalItem}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setModalItem(null);
        }}
        onConfirm={handleConfirmAddToCart}
      />

      {/* Pure Image Preview Lightbox (Only Image, No Details) */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 sm:p-8 cursor-pointer"
          >
            {/* Close Button */}
            <button
              onClick={() => setPreviewImage(null)}
              aria-label="Close image"
              className="absolute top-5 right-5 z-50 p-2.5 rounded-full bg-black/60 text-white hover:bg-black/90 hover:scale-110 active:scale-95 transition-all cursor-pointer border border-white/20 shadow-xl"
            >
              <X className="w-6 h-6 stroke-[2.5]" />
            </button>

            {/* Enlarged Image Only */}
            <motion.div
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.88, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-xl max-h-[85vh] w-auto h-auto rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-black/40 flex items-center justify-center"
            >
              <img
                src={previewImage}
                alt="Sweet Preview"
                referrerPolicy="no-referrer"
                className="w-full h-full max-h-[85vh] object-contain rounded-3xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
