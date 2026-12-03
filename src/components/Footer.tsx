import React from 'react';
import { 
  Instagram, 
  Facebook, 
  Youtube, 
  Mail, 
  MapPin, 
  Phone, 
  Clock, 
  ShieldCheck, 
  Truck, 
  Sparkles,
  Heart
} from 'lucide-react';

interface FooterProps {
  scrollToSection: (section: string) => void;
}

export default function Footer({ scrollToSection }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="main-footer" className="bg-[#18110b] text-stone-200 border-t-4 border-[#f25c05] relative z-10 pt-16 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Footer Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-16">
          
          {/* Brand & Socials Column */}
          <div className="space-y-6 text-left">
            <div className="inline-block bg-white text-[#18110b] px-6 py-2 rounded-full font-black text-lg uppercase tracking-wider shadow-md">
              SS Sweets<span className="text-[#f25c05]">®</span>
            </div>
            
            <p className="text-xs text-stone-400 leading-relaxed font-medium">
              Crafting happiness with every bite in Nagore. Premium vegetarian traditional sweets, rich damroot halwa, kova specialities, and celebration platters made with love and served with a smile.
            </p>
            
            {/* Social Icons */}
            <div className="flex gap-3">
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 bg-stone-800 hover:bg-[#f25c05] hover:text-white flex items-center justify-center rounded-full text-stone-300 transition-colors duration-300"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 bg-stone-800 hover:bg-[#f25c05] hover:text-white flex items-center justify-center rounded-full text-stone-300 transition-colors duration-300"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a 
                href="https://youtube.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-9 h-9 bg-stone-800 hover:bg-[#f25c05] hover:text-white flex items-center justify-center rounded-full text-stone-300 transition-colors duration-300"
                aria-label="YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a 
                href="mailto:mdariff@facebook.com"
                className="w-9 h-9 bg-stone-800 hover:bg-[#f25c05] hover:text-white flex items-center justify-center rounded-full text-stone-300 transition-colors duration-300"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
            
            <div className="text-[11px] text-stone-500 font-bold uppercase tracking-wider">
              Instagram: <span className="text-stone-300">@sssweets_nagore</span>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="text-left space-y-4">
            <h4 className="text-sm font-black text-white uppercase tracking-widest border-l-2 border-[#f25c05] pl-3">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-xs font-bold text-stone-400">
              <li>
                <button 
                  onClick={() => scrollToSection('home')} 
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Home
                </button>
              </li>
              <li>
                <button 
                  onClick={() => scrollToSection('sweets-menu')} 
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Sweets Menu
                </button>
              </li>
              <li>
                <button 
                  onClick={() => scrollToSection('about')} 
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Our Own Kitchens
                </button>
              </li>
              <li>
                <button 
                  onClick={() => scrollToSection('reviews')} 
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Customer Reviews
                </button>
              </li>
              <li>
                <button 
                  onClick={() => scrollToSection('contact')} 
                  className="hover:text-white transition-colors cursor-pointer text-left"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <a 
                  href="/?admin=true"
                  className="hover:text-white transition-colors cursor-pointer text-left text-[#f25c05] font-bold inline-flex items-center gap-1.5"
                >
                  <span>Admin Portal / Panel</span>
                  <span className="text-[10px] bg-orange-600/30 text-orange-400 px-1.5 py-0.5 rounded border border-orange-500/30">Deck</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Customer Service Column */}
          <div className="text-left space-y-4">
            <h4 className="text-sm font-black text-white uppercase tracking-widest border-l-2 border-[#f25c05] pl-3">
              Customer Service
            </h4>
            <ul className="space-y-2.5 text-xs font-bold text-stone-400">
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">FAQ & Help</span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">Shipping & Instant Delivery</span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">Bulk Catering Booking</span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">Terms & Conditions</span>
              </li>
              <li>
                <span className="hover:text-white transition-colors cursor-pointer">Privacy & Cookie Policy</span>
              </li>
              <li className="pt-2 text-[10px] text-[#f25c05] font-black uppercase tracking-wider">
                ✓ 100% Pure Vegetarian
              </li>
            </ul>
          </div>

          {/* Contact Details Column */}
          <div className="text-left space-y-4">
            <h4 className="text-sm font-black text-white uppercase tracking-widest border-l-2 border-[#f25c05] pl-3">
              Contact
            </h4>
            <ul className="space-y-4 text-xs font-medium text-stone-300">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#f25c05] shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  01, Opposite to Nagore Dargah Main Entrance, Periya Manavara Melpuram, Nagore – 611002, Tamil Nadu
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#f25c05] shrink-0" />
                <span className="font-mono">+91 97894 05359 / +91 94436 17452</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#f25c05] shrink-0" />
                <span className="font-mono">mdariff@facebook.com</span>
              </li>
              <li className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#f25c05] shrink-0" />
                <span>Open · Closes 10:30 PM (Daily)</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Feature Badges Sub-Footer Row */}
        <div className="border-t border-stone-800 py-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            
            {/* Badge 1 */}
            <div className="flex items-center gap-4 bg-stone-900/40 border border-stone-800 p-4 rounded-2xl text-left">
              <div className="w-12 h-12 bg-stone-800 rounded-xl flex items-center justify-center shrink-0">
                <Truck className="w-6 h-6 text-[#f25c05]" />
              </div>
              <div>
                <h5 className="text-xs font-black text-white uppercase tracking-wide">On-Time Delivery</h5>
                <p className="text-[10px] text-stone-400 mt-0.5 leading-normal">Same day express delivery</p>
              </div>
            </div>

            {/* Badge 2 */}
            <div className="flex items-center gap-4 bg-stone-900/40 border border-stone-800 p-4 rounded-2xl text-left">
              <div className="w-12 h-12 bg-stone-800 rounded-xl flex items-center justify-center shrink-0">
                <Heart className="w-6 h-6 text-[#f25c05]" />
              </div>
              <div>
                <h5 className="text-xs font-black text-white uppercase tracking-wide">Pure Vegetarian</h5>
                <p className="text-[10px] text-stone-400 mt-0.5 leading-normal">Prepared in pure ghee & milk</p>
              </div>
            </div>

            {/* Badge 3 */}
            <div className="flex items-center gap-4 bg-stone-900/40 border border-stone-800 p-4 rounded-2xl text-left">
              <div className="w-12 h-12 bg-stone-800 rounded-xl flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6 text-[#f25c05]" />
              </div>
              <div>
                <h5 className="text-xs font-black text-white uppercase tracking-wide">100% Quality Food</h5>
                <p className="text-[10px] text-stone-400 mt-0.5 leading-normal">ISO 22000 Certified facility</p>
              </div>
            </div>

            {/* Badge 4 */}
            <div className="flex items-center gap-4 bg-stone-900/40 border border-stone-800 p-4 rounded-2xl text-left">
              <div className="w-12 h-12 bg-stone-800 rounded-xl flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-[#f25c05]" />
              </div>
              <div>
                <h5 className="text-xs font-black text-white uppercase tracking-wide">@sssweets_nagore</h5>
                <p className="text-[10px] text-stone-400 mt-0.5 leading-normal">Follow our visual feed</p>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Footer Bottom copyright bar */}
      <div className="bg-[#0f0a06] py-6 text-center text-stone-500 text-xs font-bold uppercase tracking-widest">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© {currentYear} SS Sweets. All Rights Reserved.</p>
          <p className="text-[10px] text-stone-600">
            Crafted for premium Indian authentic delicacies
          </p>
        </div>
      </div>
    </footer>
  );
}
