import React, { useState } from 'react';
import { Menu, X, ShoppingBag, Phone, MapPin, Heart, User as UserIcon } from 'lucide-react';
import { CartItem, User } from '../types';

interface NavbarProps {
  cart: CartItem[];
  setIsCartOpen: (open: boolean) => void;
  scrollToSection: (id: string) => void;
  activeSection: string;
  currentUser: User | null;
}

export default function Navbar({ cart, setIsCartOpen, scrollToSection, activeSection, currentUser }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const navLinks = [
    { name: 'Home', id: 'home' },
    { name: 'About Us', id: 'about' },
    { name: 'Sweets', id: 'sweets' },
    { name: 'Reviews', id: 'reviews' },
    { name: 'Contact', id: 'contact' },
    { name: currentUser ? 'My Profile' : 'Login', id: 'auth' }
  ];

  const handleNavClick = (id: string) => {
    scrollToSection(id);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-warm-bg/90 backdrop-blur-md border-b border-ink/10 text-ink transition-all duration-300">


      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex justify-between items-center relative">
        {/* DESKTOP LOGO - Always at Left Corner on Laptop / Desktop */}
        <div 
          onClick={() => handleNavClick('home')} 
          className="hidden md:flex items-center gap-3 cursor-pointer group flex-shrink-0 mr-10 lg:mr-16"
          id="navbar-logo-desktop"
        >
          <img 
            src="https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-01%20at%209.08.35%20AM.jpeg" 
            alt="SS Sweets Logo" 
            className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-full bg-white flex-shrink-0 transition-transform duration-300 group-hover:scale-110 shadow-md shadow-accent/15 border border-ink/5"
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col text-left">
            <span className="text-base sm:text-xl font-black tracking-tight text-ink uppercase font-sans leading-none">
              SS SWEETS
            </span>
            <span className="text-[7.5px] sm:text-[9px] text-accent font-black tracking-wider uppercase mt-1 leading-none whitespace-nowrap">
              PERIYA MANAVARAMELPURAM, NAGORE - 611 002.
            </span>
          </div>
        </div>

        {/* MOBILE LOGO - Centered only on Mobile Screens */}
        <div 
          onClick={() => handleNavClick('home')} 
          className="md:hidden flex items-center gap-2 cursor-pointer group absolute left-1/2 -translate-x-1/2"
          id="navbar-logo-mobile"
        >
          <img 
            src="https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-01%20at%209.08.35%20AM.jpeg" 
            alt="SS Sweets Logo" 
            className="w-8 h-8 object-cover rounded-full bg-white flex-shrink-0 shadow-md shadow-accent/15 border border-ink/5"
            referrerPolicy="no-referrer"
          />
          <div className="flex flex-col text-left">
            <span className="text-base font-black tracking-tight text-ink uppercase font-sans leading-none">
              SS SWEETS
            </span>
            <span className="text-[6.5px] text-accent font-black tracking-wider uppercase mt-1 leading-none whitespace-nowrap">
              PERIYA MANAVARAMELPURAM, NAGORE - 611 002.
            </span>
          </div>
        </div>

        {/* DESKTOP MENU with comfortable spacing from Logo */}
        <nav className="hidden lg:flex items-center gap-7 xl:gap-8 mx-auto">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`text-xs font-black tracking-widest uppercase transition-colors relative py-2 ${
                activeSection === link.id
                  ? 'text-accent'
                  : 'text-ink/70 hover:text-accent'
              }`}
            >
              {link.name}
              {activeSection === link.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent" />
              )}
            </button>
          ))}
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-2 sm:gap-4 ml-auto">
          {/* User Account Button (Hidden on Mobile screens where Bottom Nav is active) */}
          <button
            onClick={() => handleNavClick('auth')}
            className={`hidden md:flex items-center justify-center p-2 sm:p-2.5 rounded-full border border-ink/10 transition-all duration-300 shadow-sm hover:shadow-md group cursor-pointer ${
              activeSection === 'auth'
                ? 'bg-accent text-white border-accent'
                : 'bg-card text-ink hover:text-warm-bg hover:bg-ink'
            }`}
            id="user-profile-trigger"
            title={currentUser ? `Logged in as ${currentUser.name}` : 'Login / Sign Up'}
          >
            {currentUser ? (
              currentUser.avatar ? (
                <img 
                  src={currentUser.avatar} 
                  alt={currentUser.name} 
                  className="w-4 h-4 sm:w-5 sm:h-5 rounded-full object-cover"
                />
              ) : (
                <span className="w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center font-black text-xs">
                  {currentUser.name.trim().slice(0, 2).toUpperCase()}
                </span>
              )
            ) : (
              <UserIcon className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:scale-110" />
            )}
          </button>

          {/* Cart trigger button (Hidden on Mobile screens where Bottom Nav is active) */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="hidden md:flex items-center justify-center relative p-2 sm:p-2.5 bg-card border border-ink/10 text-ink hover:text-warm-bg hover:bg-ink transition-all duration-300 rounded-full shadow-sm hover:shadow-md group cursor-pointer"
            id="cart-trigger"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:scale-110" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-accent text-white text-[9px] sm:text-[10px] font-black w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center rounded-full shadow-sm shadow-accent/40 animate-pulse">
                {totalItems}
              </span>
            )}
          </button>

          {/* Elegant Order Online Button */}
          <button
            onClick={() => handleNavClick('sweets-menu')}
            className="hidden sm:flex items-center gap-2 px-6 py-2.5 bg-accent hover:bg-accent/90 hover:scale-[1.02] text-white font-black text-xs tracking-widest uppercase transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-accent/20 active:scale-[0.98] rounded-full cursor-pointer"
            id="nav-order-online-btn"
          >
            <span>Order Online</span>
            <ShoppingBag className="w-4 h-4" />
          </button>

          {/* MOBILE MENU TOGGLE */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-1.5 sm:p-2 bg-card border border-ink/10 text-ink hover:bg-ink/5 transition-colors rounded-full shadow-sm cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>
        </div>
      </div>

      {/* MOBILE DRAWER MENU */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-warm-bg border-t border-ink/10 px-4 py-4 space-y-2 animate-fade-in shadow-lg">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`block w-full text-left px-4 py-3 text-sm font-black tracking-wider uppercase transition-all ${
                activeSection === link.id
                  ? 'bg-accent/10 text-accent border-l-4 border-accent pl-3'
                  : 'text-ink hover:bg-ink/5'
              }`}
            >
              {link.name}
            </button>
          ))}
          <div className="pt-4 border-t border-ink/10 flex flex-col gap-3">
            <div className="flex items-center gap-2 px-4 text-xs text-ink/70">
              <MapPin className="w-4 h-4 text-accent" />
              <span>Main Market, City Center</span>
            </div>
            <div className="flex items-center gap-2 px-4 text-xs text-ink/70">
              <Phone className="w-4 h-4 text-accent" />
              <span>+91 98765 43210</span>
            </div>
            <button
              onClick={() => {
                handleNavClick('sweets-menu');
                setIsMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 bg-accent hover:bg-accent/90 active:scale-[0.98] text-white font-black text-xs tracking-widest uppercase rounded-full transition-all shadow-md shadow-accent/20 cursor-pointer"
            >
              <span>Order Online Now</span>
              <ShoppingBag className="w-4 h-4" />
            </button>
            <a
              href="/?admin=true"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs tracking-wider uppercase rounded-full transition-all text-center"
            >
              <span>Admin Dashboard</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
