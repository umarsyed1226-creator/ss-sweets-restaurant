import React from 'react';
import { Award, Leaf, ShieldAlert, Heart, Flame } from 'lucide-react';

export default function AboutUs() {
  return (
    <section id="about" className="py-24 bg-white text-ink border-t border-ink/10 relative overflow-hidden">
      <div className="absolute top-1/4 right-0 w-64 h-64 bg-accent/5 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-64 h-64 bg-accent/5 rounded-full filter blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <span className="text-xs font-black tracking-widest text-accent uppercase">Our Golden Heritage</span>
          <h2 className="text-4xl sm:text-6xl font-black tracking-tighter mt-2 mb-4 uppercase text-ink">
            SS SWEETS <span className="font-serif italic text-accent lowercase font-medium">&</span> RESTAURANTS
          </h2>
          <p className="text-ink/80 text-sm sm:text-base font-medium max-w-3xl mx-auto mb-10">
            Honoring recipes passed down through generations. We began as a small sweets boutique in 1944 and have since grown into the city’s premier spot for 100% pure vegetarian premium dining.
          </p>
          <div className="mb-10 rounded-2xl overflow-hidden shadow-2xl border border-ink/10 w-full mx-auto">
            <img 
              src="https://ik.imagekit.io/mc0i0aav7i/WhatsApp%20Image%202026-07-16%20at%206.56.30%20PM.jpeg" 
              alt="SS Sweets Shop View" 
              className="w-full h-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="w-20 h-1 bg-accent mx-auto mt-6" />
        </div>

        {/* Content Block 1: Main Story */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          <div className="space-y-6 text-left">
            <h3 className="text-3xl sm:text-4xl font-black tracking-tight text-ink uppercase leading-none">
              Purity is <span className="font-serif italic text-accent lowercase">our promise</span>. Quality is our tradition.
            </h3>
            <p className="text-ink/80 text-sm leading-relaxed font-medium">
              At SS Sweets, we believe that food is not just sustenance—it is a celebration of life, family, and tradition. That is why every single sweet we handcraft, every kova we thicken, and every premium halwa and burfi we simmer is made under the strictest hygiene controls and with 100% pure vegetarian ingredients.
            </p>
            <p className="text-ink/70 text-xs sm:text-sm leading-relaxed font-medium">
              We never compromise. Our milk solids (khoya/kova) are prepared in-house daily from raw milk. Our cardamom, saffron, and nuts are sourced directly from registered growers. This relentless focus on quality ensures that every mouthful of our Rasgulla, Halwa, or Mawa Burfi tastes exactly as it was meant to in ancient royal kitchens.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="border border-ink/10 p-4 bg-warm-bg rounded-2xl shadow-md animate-fade-in">
                <p className="text-3xl font-black text-accent font-mono">1944</p>
                <p className="text-[10px] text-ink/60 font-black tracking-widest uppercase mt-1">Established Year</p>
              </div>
              <div className="border border-ink/10 p-4 bg-warm-bg rounded-2xl shadow-md animate-fade-in">
                <p className="text-3xl font-black text-accent font-mono">50+</p>
                <p className="text-[10px] text-ink/60 font-black tracking-widest uppercase mt-1">Sweets & Savories</p>
              </div>
            </div>
          </div>

          {/* Right illustration / Decorative panel */}
          <div className="relative">
            {/* Ambient accent blur */}
            <div className="absolute inset-0 bg-gradient-to-tr from-accent/10 to-accent/5 filter blur-xl" />
            
            <div className="relative bg-warm-bg border border-ink/10 p-6 sm:p-8 shadow-xl rounded-2xl space-y-6">
              <div className="flex gap-4">
                <div className="p-3 bg-white text-accent rounded-xl border border-ink/10 flex-shrink-0">
                  <Leaf className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <h4 className="font-black text-ink text-xs uppercase tracking-wider">Strictly Eggless & Gelatin-Free</h4>
                  <p className="text-xs text-ink/70 mt-1 leading-relaxed font-medium">
                    Our entire facility is strictly 100% pure vegetarian. No eggs, no meat, and zero animal-derived binders or additives are ever allowed inside.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="p-3 bg-white text-accent rounded-xl border border-ink/10 flex-shrink-0">
                  <Flame className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <h4 className="font-black text-ink text-xs uppercase tracking-wider">Prepared in Pure Desi Ghee</h4>
                  <p className="text-xs text-ink/70 mt-1 leading-relaxed font-medium">
                    Our high-end traditional sweets like Gulab Jamun and Milk Cake are made purely in certified Desi Ghee for an authentic rich flavor.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="p-3 bg-white text-accent rounded-xl border border-ink/10 flex-shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <h4 className="font-black text-ink text-xs uppercase tracking-wider">Daily Freshness Guarantee</h4>
                  <p className="text-xs text-ink/70 mt-1 leading-relaxed font-medium">
                    Unsold milk sweets are immediately cleared daily. We cook everything in small controlled batches so that our customers get maximum freshness.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section: Hygiene Process & Quality Certification */}
        <div className="bg-warm-bg border border-ink/10 p-8 sm:p-10 shadow-xl rounded-2xl">
          <h3 className="text-2xl font-black uppercase tracking-tight text-ink mb-8 text-center">Our Safe Kitchen Practices</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-2">
              <span className="text-3xl font-black text-accent block font-sans">01</span>
              <h4 className="text-xs font-black uppercase tracking-wider text-ink">Ingredient Sterilization</h4>
              <p className="text-xs text-ink/70 leading-relaxed font-medium">
                All dry nuts, spices, flour, and raw dairy are certified for moisture, mold, and biological safety before batch baking.
              </p>
            </div>
            <div className="text-center space-y-2">
              <span className="text-3xl font-black text-accent block font-sans">02</span>
              <h4 className="text-xs font-black uppercase tracking-wider text-ink">Sanitized Packaging</h4>
              <p className="text-xs text-ink/70 leading-relaxed font-medium">
                Orders are packed in high-grade food containers sealed under tamper-evident film to ensure absolute security and maintain heat.
              </p>
            </div>
            <div className="text-center space-y-2">
              <span className="text-3xl font-black text-accent block font-sans">03</span>
              <h4 className="text-xs font-black uppercase tracking-wider text-ink">Contactless Deliveries</h4>
              <p className="text-xs text-ink/70 leading-relaxed font-medium">
                Our drivers are checked for temperature daily, utilize single-use hand gloves, and deliver with zero-contact hygiene protocols.
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
