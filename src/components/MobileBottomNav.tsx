import React from 'react';
import { Home, UtensilsCrossed, ShoppingBag, User as UserIcon } from 'lucide-react';
import { CartItem, User } from '../types';

interface MobileBottomNavProps {
  activeSection: string;
  scrollToSection: (id: string) => void;
  cart: CartItem[];
  setIsCartOpen: (open: boolean) => void;
  currentUser: User | null;
}

export default function MobileBottomNav({
  activeSection,
  scrollToSection,
  cart,
  setIsCartOpen,
  currentUser,
}: MobileBottomNavProps) {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const isHomeActive = activeSection === 'home';
  const isMenuActive = activeSection === 'sweets-menu' || activeSection === 'sweets' || activeSection === 'kova' || activeSection === 'halwa' || activeSection === 'burfi';
  const isProfileActive = activeSection === 'auth';

  return (
    <nav 
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-ink/10 shadow-[0_-4px_24px_rgba(0,0,0,0.08)] px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="max-w-md mx-auto grid grid-cols-4 items-center">
        {/* HOME BUTTON */}
        <button
          onClick={() => scrollToSection('home')}
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition-all duration-200 active:scale-95 ${
            isHomeActive
              ? 'text-accent font-bold'
              : 'text-ink/60 hover:text-ink font-medium'
          }`}
          id="mobile-nav-home"
        >
          <div className={`p-1 rounded-full transition-colors ${isHomeActive ? 'bg-accent/10' : ''}`}>
            <Home size={22} strokeWidth={isHomeActive ? 2.5 : 2} />
          </div>
          <span className="text-[11px] tracking-wide mt-0.5">Home</span>
        </button>

        {/* MENU BUTTON */}
        <button
          onClick={() => scrollToSection('sweets-menu')}
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition-all duration-200 active:scale-95 ${
            isMenuActive
              ? 'text-accent font-bold'
              : 'text-ink/60 hover:text-ink font-medium'
          }`}
          id="mobile-nav-menu"
        >
          <div className={`p-1 rounded-full transition-colors ${isMenuActive ? 'bg-accent/10' : ''}`}>
            <UtensilsCrossed size={22} strokeWidth={isMenuActive ? 2.5 : 2} />
          </div>
          <span className="text-[11px] tracking-wide mt-0.5">Menu</span>
        </button>

        {/* CART BUTTON */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="flex flex-col items-center justify-center py-1 rounded-xl transition-all duration-200 active:scale-95 text-ink/60 hover:text-ink font-medium relative"
          id="mobile-nav-cart"
        >
          <div className="p-1 rounded-full relative">
            <ShoppingBag size={22} strokeWidth={2} />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-sm animate-pulse">
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            )}
          </div>
          <span className="text-[11px] tracking-wide mt-0.5">Cart</span>
        </button>

        {/* PROFILE BUTTON */}
        <button
          onClick={() => scrollToSection('auth')}
          className={`flex flex-col items-center justify-center py-1 rounded-xl transition-all duration-200 active:scale-95 ${
            isProfileActive
              ? 'text-accent font-bold'
              : 'text-ink/60 hover:text-ink font-medium'
          }`}
          id="mobile-nav-profile"
        >
          <div className={`p-1 rounded-full transition-colors ${isProfileActive ? 'bg-accent/10' : ''}`}>
            {currentUser?.avatar ? (
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                className="w-5 h-5 rounded-full object-cover border border-accent/40"
              />
            ) : (
              <UserIcon size={22} strokeWidth={isProfileActive ? 2.5 : 2} />
            )}
          </div>
          <span className="text-[11px] tracking-wide mt-0.5 truncate max-w-[65px]">
            {currentUser ? 'Profile' : 'Profile'}
          </span>
        </button>
      </div>
    </nav>
  );
}
