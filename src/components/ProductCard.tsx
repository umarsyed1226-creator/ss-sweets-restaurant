import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Check, Flame, ShoppingBag } from 'lucide-react';
import { MenuItem } from '../types';
import { getPriceForWeight } from '../data';

interface ProductCardProps {
  key?: React.Key;
  item: MenuItem;
  onOpenWeightModal: (item: MenuItem) => void;
  qtyInCart: number;
  isAdded: boolean;
  index?: number;
}

export default function ProductCard({
  item,
  onOpenWeightModal,
  qtyInCart,
  isAdded,
  index = 0,
}: ProductCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Compute starting/base price for 250g (or base portion)
  const defaultWeight = '250g';
  const basePrice = getPriceForWeight(item, defaultWeight);
  const isAvailable = item.isAvailable !== false;

  const handleMouseEnter = () => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  // Stagger entrance delay based on 3-column index position
  const staggerDelay = (index % 3) * 0.12;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.5, delay: staggerDelay, ease: [0.22, 1, 0.36, 1] }}
      id={`menu-card-${item.id}`}
      className="group bg-white rounded-3xl border border-ink/10 overflow-hidden flex flex-col justify-between shadow-[0_8px_30px_rgb(0,0,0,0.05)] hover:shadow-[0_20px_45px_rgba(255,92,0,0.14)] hover:-translate-y-2 hover:border-accent/30 active:scale-[0.99] transition-all duration-350"
    >
      {/* Top Media Header with subtle zoom */}
      <div
        className="relative h-60 sm:h-64 overflow-hidden bg-warm-bg cursor-pointer select-none"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={() => isAvailable && onOpenWeightModal(item)}
      >
        {/* Product Media (Video / Image with subtle smooth zoom) */}
        {item.video ? (
          <>
            <img
              src={item.image}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-108 group-hover:opacity-0 z-10"
              loading="lazy"
            />
            <video
              ref={videoRef}
              src={item.video}
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108 z-0"
            />
          </>
        ) : item.image ? (
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-accent/5 flex items-center justify-center text-accent/30">
            <Sparkles className="w-12 h-12" />
          </div>
        )}

        {/* Subtle Dark Gradient Overlay for Badges Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-70 group-hover:opacity-50 transition-opacity pointer-events-none" />

        {/* Top Badges Row */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex justify-between items-start pointer-events-none z-10">
          {/* Category Tag */}
          <span className="bg-ink/90 backdrop-blur-md text-white text-[10px] font-black tracking-widest uppercase px-3 py-1 rounded-full shadow-md border border-white/10">
            {item.category}
          </span>

          {/* Bestseller / Popular Badges */}
          <div className="flex flex-col gap-1.5 items-end">
            {item.isBestSeller && (
              <span className="bg-accent text-white text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full shadow-md shadow-accent/40 flex items-center gap-1 border border-white/20 animate-badge-pulse">
                <Sparkles className="w-3 h-3 fill-white" />
                <span>BEST SELLER</span>
              </span>
            )}
            {item.isPopular && !item.isBestSeller && (
              <span className="bg-white/95 backdrop-blur-md text-ink text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full shadow-md">
                POPULAR
              </span>
            )}
          </div>
        </div>

        {/* Bottom Media Badges */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex justify-between items-end pointer-events-none z-10">
          {/* Veg / Non-Veg Indicator */}
          {item.isVeg !== undefined && (
            <span
              className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider backdrop-blur-md flex items-center gap-1.5 shadow-sm border ${
                item.isVeg
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/30'
                  : 'bg-rose-950/80 text-rose-300 border-rose-500/30'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  item.isVeg ? 'bg-emerald-400' : 'bg-rose-400'
                }`}
              />
              <span>{item.isVeg ? '100% VEG' : 'NON-VEG'}</span>
            </span>
          )}

          {/* Portion/Stock Tag */}
          {item.availableStock !== undefined && (
            <span className="bg-ink/90 backdrop-blur-md text-white/90 text-[10px] font-bold font-mono px-2.5 py-0.5 rounded-full shadow-sm">
              Stock: {item.availableStock} {item.stockType === 'weight' ? 'kg' : 'pcs'}
            </span>
          )}
        </div>

        {/* Sold Out Overlay */}
        {!isAvailable && (
          <div className="absolute inset-0 bg-ink/75 backdrop-blur-xs flex items-center justify-center z-20">
            <span className="text-white border-2 border-white/80 font-black text-sm tracking-widest uppercase px-4 py-2 rotate-[-8deg] rounded-xl shadow-2xl bg-red-600/90">
              SOLD OUT
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-5 sm:p-6 flex-grow flex flex-col justify-between">
        <div>
          {/* Item Name & Spicy Level */}
          <div className="flex justify-between items-start gap-2 mb-1.5">
            <h3
              onClick={() => isAvailable && onOpenWeightModal(item)}
              className="text-lg sm:text-xl font-black text-accent group-hover:text-accent/90 transition-colors uppercase tracking-tight leading-snug cursor-pointer line-clamp-1"
            >
              {item.name}
            </h3>

            {item.spicyLevel && item.spicyLevel > 0 && (
              <div
                className="flex gap-0.5 text-accent flex-shrink-0 pt-0.5"
                title={`${item.spicyLevel}/3 Spicy Level`}
              >
                {Array.from({ length: item.spicyLevel }).map((_, idx) => (
                  <Flame key={idx} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <p className="text-ink/65 text-xs line-clamp-2 mb-4 font-medium leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Bottom Row: Price & Animated Add to Cart Button */}
        <div className="pt-4 border-t border-ink/8 flex items-center justify-between gap-3">
          {/* Price display: cleanly showing starting price for 250g */}
          <div className="flex flex-col">
            <span className="text-[10px] text-ink/50 font-black tracking-wider uppercase">
              Starting from
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black font-mono text-accent tracking-tight">
                ₹{basePrice}
              </span>
              <span className="text-[11px] font-bold text-ink/40 font-mono">
                / {defaultWeight}
              </span>
            </div>
          </div>

          {/* Action Button: Opens Weight Selection Bottom Sheet / Modal with Orange Glow */}
          <div className="flex items-center gap-2">
            {qtyInCart > 0 && (
              <span className="text-[10px] font-black bg-accent/10 text-accent px-2.5 py-1.5 rounded-full border border-accent/20 whitespace-nowrap">
                {qtyInCart} in cart
              </span>
            )}

            <button
              type="button"
              disabled={!isAvailable}
              onClick={() => onOpenWeightModal(item)}
              className={`relative px-4 py-2.5 rounded-full text-xs font-black tracking-wider uppercase transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-md ${
                !isAvailable
                  ? 'bg-stone-200 text-stone-400 cursor-not-allowed shadow-none'
                  : isAdded
                  ? 'bg-emerald-600 text-white shadow-emerald-600/30 scale-105'
                  : 'bg-accent text-white hover:bg-accent/90 hover:scale-105 active:scale-95 shadow-accent/25 animate-orange-glow'
              }`}
            >
              {!isAvailable ? (
                <span>Sold Out</span>
              ) : isAdded ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
