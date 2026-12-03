import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, Check } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    inquiryType: 'general',
    message: ''
  });
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Validate fields
    if (!formData.name || !formData.email || !formData.phone || !formData.message) {
      alert('Please fill in all mandatory fields.');
      return;
    }

    // Process submission
    setIsSent(true);
    setFormData({
      name: '',
      email: '',
      phone: '',
      inquiryType: 'general',
      message: ''
    });

    setTimeout(() => {
      setIsSent(false);
    }, 4000);
  };

  return (
    <section id="contact" className="bg-white text-ink border-t border-ink/10 relative pt-16 pb-24">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-black tracking-widest text-accent uppercase">Connect With Us</span>
          <h2 className="text-4xl sm:text-6xl font-black tracking-tighter mt-2 mb-4 uppercase text-ink">
            Reach Our Kitchens
          </h2>
          <p className="text-ink/80 text-sm sm:text-base font-medium">
            Have catering inquiries for wedding functions, need customized corporate gift boxes, or simply want to share your dining feedback? We are here to listen!
          </p>
          <div className="w-20 h-1 bg-accent mx-auto mt-6" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16 items-start">
          
          {/* Info Side */}
          <div className="space-y-8 text-left">
            <h3 className="text-2xl font-black uppercase text-ink">Sweets & Timings</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Address card */}
              <div className="border border-ink/10 p-5 bg-warm-bg flex gap-4 shadow-md rounded-2xl">
                <div className="p-3 bg-white text-accent h-11 w-11 flex items-center justify-center rounded-xl border border-ink/10 flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-ink uppercase tracking-wide">Main Store Location</h4>
                  <p className="text-xs text-ink/80 mt-1 leading-normal font-medium">
                    01, Ss Sweets and Restaurant,<br />
                    Opposite to Nagore Dharga Main Entrance,<br />
                    Periya Manavara Melpuram, Nagore, Nagore-611002, Tamil Nadu
                  </p>
                </div>
              </div>

              {/* Hours card */}
              <div className="border border-ink/10 p-5 bg-warm-bg flex gap-4 shadow-md rounded-2xl">
                <div className="p-3 bg-white text-accent h-11 w-11 flex items-center justify-center rounded-xl border border-ink/10 flex-shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-ink uppercase tracking-wide">Opening Timings</h4>
                  <p className="text-xs text-ink/80 mt-1 leading-normal font-mono font-medium">
                    <span className="font-black text-ink">Weekdays:</span> 8:00 AM - 10:30 PM<br />
                    <span className="font-black text-ink">Weekends:</span> 7:30 AM - 11:00 PM<br />
                    <span className="text-emerald-600 font-black font-sans text-[10px] uppercase">Open All 7 Days</span>
                  </p>
                </div>
              </div>

              {/* Phone card */}
              <div className="border border-ink/10 p-5 bg-warm-bg flex gap-4 shadow-md rounded-2xl">
                <div className="p-3 bg-white text-accent h-11 w-11 flex items-center justify-center rounded-xl border border-ink/10 flex-shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-ink uppercase tracking-wide">Hotline & Delivery</h4>
                  <p className="text-xs text-ink/80 mt-1 leading-normal font-mono font-medium">
                    +91 97894 05359<br />
                    +91 94436 17452
                  </p>
                </div>
              </div>

              {/* Email card */}
              <div className="border border-ink/10 p-5 bg-warm-bg flex gap-4 shadow-md rounded-2xl">
                <div className="p-3 bg-white text-accent h-11 w-11 flex items-center justify-center rounded-xl border border-ink/10 flex-shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-ink uppercase tracking-wide">Email Inquiries</h4>
                  <p className="text-xs text-ink/80 mt-1 leading-normal font-mono font-medium">
                    mdariff@facebook.com
                  </p>
                </div>
              </div>
            </div>

            {/* Location Card */}
            <a 
              href="https://maps.google.com/?q=SS+Sweets+and+Restaurant,+Nagore" 
              target="_blank" 
              rel="noopener noreferrer"
              className="block relative border border-ink/10 bg-warm-bg shadow-md rounded-2xl p-6 sm:p-8 hover:bg-white hover:border-accent/30 transition-colors group overflow-hidden"
            >
              {/* Custom SVG Stylized Map Background */}
              <div className="absolute inset-0 opacity-20 pointer-events-none group-hover:opacity-30 transition-opacity">
                <svg width="100%" height="100%" className="text-ink">
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                  </pattern>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                  <line x1="0" y1="50" x2="600" y2="150" stroke="currentColor" strokeWidth="6" />
                  <line x1="100" y1="0" x2="100" y2="300" stroke="currentColor" strokeWidth="4" />
                  <line x1="300" y1="0" x2="300" y2="300" stroke="currentColor" strokeWidth="8" />
                  <circle cx="300" cy="100" r="40" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
                </svg>
              </div>

              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity z-0">
                <MapPin className="w-24 h-24 text-accent" />
              </div>
              <div className="relative z-10">
                <h4 className="text-lg font-black text-ink uppercase tracking-wide mb-6 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-accent animate-bounce" />
                  SS Sweets & Restaurant (Main Outlet)
                </h4>
                
                <h5 className="text-xs font-black text-ink uppercase tracking-wide mb-2">Address</h5>
                <p className="text-[11px] sm:text-xs text-ink/80 leading-relaxed font-medium mb-6">
                  SS Sweets & Restaurant<br />
                  01, Opposite to Nagore Dargah Main Entrance,<br />
                  Periya Manavara Melpuram,<br />
                  Nagore – 611002,<br />
                  Tamil Nadu, India.
                </p>

                <div className="inline-flex items-center justify-center gap-2 bg-accent text-white px-5 py-2.5 rounded-full text-xs font-black tracking-widest uppercase shadow-md shadow-accent/20 group-hover:bg-accent/90 transition-colors">
                  📍 Get Directions
                </div>
              </div>
            </a>
          </div>

          {/* Form Side */}
          <div className="bg-warm-bg border border-ink/10 p-6 sm:p-8 shadow-xl rounded-2xl">
            <h3 className="text-xl font-black uppercase text-ink mb-6 text-left">Inquiry & Feedback Desk</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-ink uppercase tracking-widest">FullName *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ramesh Chandra"
                  className="w-full bg-white border border-ink/10 py-2.5 px-4 rounded-xl text-xs sm:text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black text-ink uppercase tracking-widest">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="ramesh@gmail.com"
                    className="w-full bg-white border border-ink/10 py-2.5 px-4 rounded-xl text-xs sm:text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black text-ink uppercase tracking-widest">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 99887 76655"
                    className="w-full bg-white border border-ink/10 py-2.5 px-4 rounded-xl text-xs sm:text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-ink uppercase tracking-widest">Type of Inquiry *</label>
                <select
                  value={formData.inquiryType}
                  onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                  className="w-full bg-white border border-ink/10 py-2.5 px-4 rounded-xl text-xs sm:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent cursor-pointer"
                >
                  <option value="general">General Feedback / Inquiries</option>
                  <option value="catering">Catering Event Request (Wedding/Party)</option>
                  <option value="corporate">Corporate Gifting (Sweet Boxes)</option>
                  <option value="complaint">Service Issue / Delivery Concern</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-ink uppercase tracking-widest">Your Detailed Message *</label>
                <textarea
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Provide complete guest counts, location addresses, or dessert platter choices..."
                  className="w-full bg-white border border-ink/10 p-4 text-xs sm:text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent rounded-xl h-28 resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 bg-accent hover:bg-accent/90 text-white font-black tracking-widest uppercase text-xs transition-all shadow-md shadow-accent/20 flex items-center justify-center gap-2 rounded-full cursor-pointer"
                  id="contact-submit-btn"
                >
                  {isSent ? (
                    <>
                      <Check className="w-4 h-4 text-white stroke-[3px]" />
                      <span>Message Transmitted Successfully!</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Footer legal disclaimer */}
        <div className="pt-8 border-t border-ink/10 text-center text-ink/50 text-[11px] leading-relaxed font-bold">
          <p>© {new Date().getFullYear()} SS Sweets & Restaurants (SS Food Ventures). All Rights Reserved.</p>
          <p className="mt-1">ISO 9001:2015 & ISO 22000 Quality Management Certified facility. Pure Vegetarian culinary preparations.</p>
        </div>

      </div>
    </section>
  );
}
