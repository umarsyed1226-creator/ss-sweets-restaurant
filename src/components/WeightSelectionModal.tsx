import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Minus, ShoppingBag, Sparkles, Check, Flame } from 'lucide-react';
import { MenuItem } from '../types';
import { WEIGHT_OPTIONS, getPriceForWeight } from '../data';

interface WeightSelectionModalProps {
  item: MenuItem | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (item: MenuItem, selectedWeight: string, quantity: number) => void;
}

export default function WeightSelectionModal({
  item,
  isOpen,
  onClose,
  onConfirm,
}: WeightSelectionModalProps) {
  const [selectedWeight, setSelectedWeight] = useState<string>('250g');
  const [quantity, setQuantity] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Reset state whenever a new item is selected
  useEffect(() => {
    if (item) {
      // Default to 250g or whatever portion is default
      setSelectedWeight('250g');
      setQuantity(1);
      setIsSubmitting(false);
    }
  }, [item, isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !item) return null;

  const unitPrice = getPriceForWeight(item, selectedWeight);
  const totalPrice = unitPrice * quantity;
  const isAvailable = item.isAvailable !== false;

  const handleIncrement = () => {
    if (item.availableStock !== undefined && quantity >= item.availableStock) {
      return;
    }
    setQuantity((q) => q + 1);
  };

  const handleDecrement = () => {
    setQuantity((q) => (q > 1 ? q - 1 : 1));
  };

  const handleConfirm = () => {
    if (!isAvailable || isSubmitting) return;
    setIsSubmitting(true);
    onConfirm(item, selectedWeight, quantity);
    setTimeout(() => {
      setIsSubmitting(false);
      onClose();
    }, 300);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-ink/60 backdrop-blur-sm"
        />

        {/* Modal / Bottom Sheet Content */}
        <motion.div
          initial={{ y: '100%', opacity: 0.8 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className="relative w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-ink/10 overflow-hidden z-10 max-h-[90vh] flex flex-col"
        >
          {/* Header with Product Preview */}
          <div className="relative p-5 sm:p-6 bg-warm-bg border-b border-ink/10">
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/80 hover:bg-white text-ink/70 hover:text-ink shadow-sm border border-ink/10 flex items-center justify-center transition-all cursor-pointer z-10"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex gap-4 items-center pr-8">
              {/* Thumbnail */}
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-white border border-ink/10 flex-shrink-0 shadow-sm">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-accent/5 text-accent">
                    <Sparkles className="w-8 h-8" />
                  </div>
                )}
                {item.isVeg && (
                  <span className="absolute bottom-1.5 left-1.5 w-4 h-4 rounded-sm bg-white border border-emerald-600 flex items-center justify-center shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  </span>
                )}
              </div>

              {/* Title & Category Info */}
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black uppercase tracking-wider bg-accent/10 text-accent px-2 py-0.5 rounded-full">
                    {item.category}
                  </span>
                  {item.isBestSeller && (
                    <span className="text-[10px] font-black uppercase tracking-wider bg-accent text-white px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs shadow-accent/30">
                      <Sparkles className="w-2.5 h-2.5 fill-white" />
                      <span>Best Seller</span>
                    </span>
                  )}
                  {item.spicyLevel && item.spicyLevel > 0 && (
                    <div className="flex gap-0.5 text-accent" title={`${item.spicyLevel}/3 Spicy`}>
                      {Array.from({ length: item.spicyLevel }).map((_, i) => (
                        <Flame key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  )}
                </div>

                <h3 className="text-lg sm:text-xl font-black text-ink uppercase tracking-tight truncate">
                  {item.name}
                </h3>
                <p className="text-xs text-ink/60 line-clamp-2 mt-0.5 font-medium leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          </div>

          {/* Modal Body */}
          <div className="p-5 sm:p-6 space-y-6 overflow-y-auto">
            {/* Weight Selection Section */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="text-xs font-black uppercase tracking-wider text-ink/80 flex items-center gap-1.5">
                  <span>1. Select Weight / Size</span>
                </label>
                <span className="text-xs font-bold text-accent font-mono bg-accent/10 px-2 py-0.5 rounded-md">
                  {selectedWeight} selected
                </span>
              </div>

              {/* Weight Options Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {WEIGHT_OPTIONS.map((w) => {
                  const isSelected = selectedWeight === w;
                  const priceForThisWeight = getPriceForWeight(item, w);

                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setSelectedWeight(w)}
                      className={`group relative p-3 rounded-2xl border-2 transition-all duration-200 flex flex-col items-center justify-center gap-1 cursor-pointer ${
                        isSelected
                          ? 'bg-accent text-white border-accent shadow-lg shadow-accent/25 scale-[1.02]'
                          : 'bg-warm-bg/70 hover:bg-accent/5 text-ink border-ink/10 hover:border-accent/30'
                      }`}
                    >
                      <span className="text-sm font-black tracking-tight uppercase">
                        {w}
                      </span>
                      <span
                        className={`text-xs font-bold font-mono ${
                          isSelected ? 'text-white/95' : 'text-accent'
                        }`}
                      >
                        ₹{priceForThisWeight}
                      </span>

                      {isSelected && (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white text-accent flex items-center justify-center shadow-md">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Controls Section */}
            <div className="bg-warm-bg/60 p-4 rounded-2xl border border-ink/10 flex items-center justify-between">
              <div>
                <label className="text-xs font-black uppercase tracking-wider text-ink/80 block">
                  2. Quantity
                </label>
                <span className="text-[11px] text-ink/50 font-medium">
                  {selectedWeight} × {quantity}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleDecrement}
                  disabled={quantity <= 1}
                  className="w-10 h-10 rounded-xl bg-white border border-ink/15 text-ink hover:bg-ink/5 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shadow-xs transition-all cursor-pointer active:scale-95"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>

                <span className="w-10 text-center text-lg font-black font-mono text-ink">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={handleIncrement}
                  disabled={item.availableStock !== undefined && quantity >= item.availableStock}
                  className="w-10 h-10 rounded-xl bg-white border border-ink/15 text-ink hover:bg-ink/5 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shadow-xs transition-all cursor-pointer active:scale-95"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Price Summary Breakdown */}
            <div className="pt-2 border-t border-ink/10 flex justify-between items-baseline">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-ink/50 block">
                  Total Price
                </span>
                <span className="text-xs text-ink/60 font-medium">
                  (₹{unitPrice} × {quantity})
                </span>
              </div>
              <div className="text-right">
                <span className="text-3xl font-black font-mono text-accent tracking-tight">
                  ₹{totalPrice}
                </span>
              </div>
            </div>
          </div>

          {/* Modal Footer / Confirm Button */}
          <div className="p-5 sm:p-6 bg-white border-t border-ink/10">
            <button
              type="button"
              disabled={!isAvailable || isSubmitting}
              onClick={handleConfirm}
              className={`w-full py-4 px-6 rounded-2xl font-black uppercase tracking-wider text-sm transition-all duration-200 flex items-center justify-center gap-2.5 shadow-lg ${
                !isAvailable
                  ? 'bg-ink/20 text-ink/40 cursor-not-allowed shadow-none'
                  : 'bg-accent text-white hover:bg-accent/95 hover:shadow-accent/35 active:scale-[0.99] cursor-pointer shadow-accent/25'
              }`}
            >
              <ShoppingBag className="w-5 h-5" />
              <span>Confirm & Add to Cart • ₹{totalPrice}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
