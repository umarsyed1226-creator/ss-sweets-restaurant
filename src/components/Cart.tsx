import React, { useState, useEffect } from 'react';
import { X, Trash2, ShoppingBag, Plus, Minus, ArrowRight, MessageSquare, Truck, Store } from 'lucide-react';
import { CartItem, MenuItem, User } from '../types';
import { calculateDeliveryFee, calculateTotalWeightGrams } from '../data';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  updateQuantity: (itemId: string, newQty: number) => void;
  removeFromCart: (itemId: string) => void;
  updateNotes: (itemId: string, notes: string) => void;
  onCheckout: (deliveryMethod: 'delivery' | 'pickup', address: string) => void;
  currentUser: User | null;
}

export default function Cart({
  isOpen,
  onClose,
  cart,
  updateQuantity,
  removeFromCart,
  updateNotes,
  onCheckout,
  currentUser
}: CartProps) {
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
  
  const [customerName, setCustomerName] = useState(() => currentUser?.name || '');
  const [customerPhone, setCustomerPhone] = useState(() => currentUser?.phone ? currentUser.phone.replace(/[^\d]/g, '').slice(0, 10) : '');
  const [deliveryAddress, setDeliveryAddress] = useState(() => currentUser?.address || '');

  // Keep state synced with current user profile
  useEffect(() => {
    if (currentUser) {
      setCustomerName(currentUser.name || '');
      setCustomerPhone(currentUser.phone ? currentUser.phone.replace(/[^\d]/g, '').slice(0, 10) : '');
      setDeliveryAddress(currentUser.address || '');
    } else {
      setCustomerName('');
      setCustomerPhone('');
      setDeliveryAddress('');
    }
  }, [currentUser]);

  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [tempNotes, setTempNotes] = useState('');

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => {
    const unitPrice = item.pricePerUnit !== undefined ? item.pricePerUnit : item.menuItem.price;
    return sum + (unitPrice * item.quantity);
  }, 0);
  const deliveryFee = calculateDeliveryFee(cart, deliveryMethod);
  const totalWeightGrams = calculateTotalWeightGrams(cart);
  const total = subtotal + deliveryFee;

  const handleStartEditingNotes = (itemId: string, currentNotes: string) => {
    setEditingNotesId(itemId);
    setTempNotes(currentNotes);
  };

  const handleSaveNotes = (itemId: string) => {
    updateNotes(itemId, tempNotes);
    setEditingNotesId(null);
  };

  const handleCheckoutClick = () => {
    if (!currentUser) {
      alert('Please sign in or create an account first to complete your checkout.');
      onClose();
      return;
    }
    if (!customerName.trim()) {
      alert('Please enter your Name for checkout.');
      return;
    }
    if (!customerPhone.trim() || !customerPhone.match(/^\+?[\d\s-]{10,14}$/)) {
      alert('Please enter a valid 10-digit Phone Number.');
      return;
    }
    if (!deliveryAddress.trim()) {
      alert('Please enter your Delivery Address.');
      return;
    }

    // Save temporary details for checkout personalization in PaymentGateway
    localStorage.setItem('ss_sweets_checkout_details', JSON.stringify({
      name: customerName,
      phone: customerPhone,
      address: deliveryAddress
    }));

    onCheckout('delivery', deliveryAddress);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-modal="true" role="dialog">
      {/* Dark overlay backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Cart Slider Panel */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-warm-bg border-l border-ink/5 text-ink flex flex-col h-full shadow-2xl rounded-l-3xl overflow-hidden">
          
          {/* Header */}
          <div className="p-6 border-b border-ink/5 flex justify-between items-center bg-card">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-accent" />
              <h2 className="text-lg font-black uppercase tracking-tight text-ink">Your Delicious Cart</h2>
              <span className="text-[10px] bg-accent/5 text-accent px-2 py-0.5 border border-accent/10 rounded-full font-bold uppercase">
                {cart.length} item{cart.length !== 1 && 's'}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-2 border border-ink/10 bg-card text-ink hover:text-warm-bg hover:bg-ink transition-colors rounded-full flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {cart.length > 0 ? (
              <>
                {/* Checkout Information Form */}
                <div className="bg-card border border-ink/5 p-4 rounded-2xl shadow-sm mb-6 space-y-4 text-left">
                  <h3 className="text-xs font-black text-accent uppercase tracking-widest border-b border-ink/5 pb-2 mb-2">
                    📍 Delivery & Contact Details
                  </h3>
                  
                  {/* Customer Name */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black text-ink uppercase tracking-wider" htmlFor="customer-name">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="customer-name"
                      name="name"
                      autoComplete="name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Syed Ameer"
                      className="w-full bg-warm-bg border border-ink/10 px-3 py-2 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent rounded-xl"
                    />
                  </div>

                  {/* Customer Phone */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black text-ink uppercase tracking-wider" htmlFor="customer-phone">
                      Phone Number (10 Digits) *
                    </label>
                    <input
                      type="tel"
                      id="customer-phone"
                      name="phone"
                      autoComplete="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="e.g. 9876543210"
                      className="w-full bg-warm-bg border border-ink/10 px-3 py-2 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent rounded-xl"
                    />
                  </div>

                  {/* Delivery Address */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-black text-ink uppercase tracking-wider" htmlFor="customer-address">
                      Delivery Address *
                    </label>
                    <textarea
                      id="customer-address"
                      name="address"
                      autoComplete="street-address"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Enter flat/house no, street, landmark, pincode..."
                      className="w-full bg-warm-bg border border-ink/10 p-3 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent h-16 resize-none rounded-xl"
                    />
                  </div>

                  {/* Online Payment Method Indicator */}
                  <div className="bg-emerald-500/5 text-emerald-600 text-[10px] p-2.5 border border-emerald-500/10 rounded-xl font-bold flex items-start gap-2">
                    <span className="text-xs">💳</span>
                    <div>
                      <p className="uppercase tracking-wider font-extrabold text-emerald-700">Online Payment only</p>
                      <p className="text-emerald-600/70 mt-0.5 font-semibold">Pay securely online via Card, GPay, PhonePe, Paytm, or UPI upon final checkout.</p>
                    </div>
                  </div>
                </div>

                {/* Items loop */}
                <div className="space-y-4">
                  {cart.map((item) => {
                    const itemKey = item.selectedWeight ? `${item.menuItem.id}-${item.selectedWeight}` : item.menuItem.id;
                    const unitPrice = item.pricePerUnit !== undefined ? item.pricePerUnit : item.menuItem.price;

                    return (
                      <div 
                        key={itemKey}
                        className="bg-card border border-ink/5 p-4 flex flex-col gap-3 shadow-md rounded-2xl"
                      >
                        <div className="flex gap-4">
                          {/* Dish Thumb */}
                          <img
                            src={item.menuItem.image}
                            alt={item.menuItem.name}
                            referrerPolicy="no-referrer"
                            className="w-16 h-16 object-cover rounded-xl border border-ink/5 flex-shrink-0"
                          />

                          {/* Dish Info */}
                          <div className="flex-grow min-w-0">
                            <div className="flex justify-between items-start gap-1">
                              <div>
                                <h4 className="text-sm font-black text-ink uppercase tracking-tight truncate">
                                  {item.menuItem.name}
                                </h4>
                                {item.selectedWeight && (
                                  <span className="inline-block mt-0.5 text-[10px] font-black uppercase tracking-wider bg-accent/10 text-accent px-2 py-0.5 rounded font-mono border border-accent/20">
                                    {item.selectedWeight}
                                  </span>
                                )}
                              </div>
                              <span className="text-sm font-black text-accent font-mono flex-shrink-0">
                                ₹{unitPrice * item.quantity}
                              </span>
                            </div>
                            
                            <p className="text-[11px] text-ink/50 mt-0.5 font-bold font-mono">
                              ₹{unitPrice} / {item.selectedWeight || 'unit'}
                            </p>

                            {/* Controls row */}
                            <div className="flex justify-between items-center mt-3">
                              <div className="flex items-center gap-1.5 bg-warm-bg border border-ink/5 p-1 rounded-xl">
                                <button
                                  onClick={() => updateQuantity(itemKey, item.quantity - 1)}
                                  className="p-1 rounded bg-card border border-ink/10 text-ink hover:text-warm-bg hover:bg-ink transition-colors flex items-center justify-center cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-black font-mono px-2 min-w-[20px] text-center">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                                  className="p-1 rounded bg-card border border-ink/10 text-ink hover:text-warm-bg hover:bg-ink transition-colors flex items-center justify-center cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <button
                                onClick={() => removeFromCart(itemKey)}
                                className="text-ink/40 hover:text-accent p-1 transition-colors cursor-pointer"
                                title="Delete Item"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Item custom note/instructions */}
                        <div className="bg-warm-bg p-2.5 border border-ink/5 rounded-xl">
                          {editingNotesId === itemKey ? (
                            <div className="flex gap-2">
                              <input
                                type="text"
                                name={`item-instruction-${itemKey}`}
                                autoComplete="off"
                                value={tempNotes}
                                onChange={(e) => setTempNotes(e.target.value)}
                                placeholder="e.g. Less sweet, separate box..."
                                className="flex-grow bg-card border border-ink/10 text-xs px-2.5 py-1.5 text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent rounded-lg"
                                autoFocus
                              />
                              <button
                                onClick={() => handleSaveNotes(itemKey)}
                                className="bg-accent text-white text-[10px] font-black px-3 py-1 rounded-lg hover:bg-accent/90 cursor-pointer"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between text-[11px] text-ink/70 font-semibold">
                              <span className="flex items-center gap-1">
                                <MessageSquare className="w-3.5 h-3.5 text-ink/40" />
                                <span className="truncate max-w-[200px] sm:max-w-[240px]">
                                  {item.notes ? `Note: "${item.notes}"` : 'Add preparation instructions...'}
                                </span>
                              </span>
                              <button
                                onClick={() => handleStartEditingNotes(itemKey, item.notes || '')}
                                className="text-accent hover:underline text-[10px] font-black uppercase tracking-wider cursor-pointer"
                              >
                                {item.notes ? 'Edit' : 'Add'}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="text-center py-20 flex flex-col items-center justify-center h-full">
                <div className="w-16 h-16 bg-card border border-ink/5 rounded-full flex items-center justify-center text-accent/60 mb-4 shadow-md shadow-accent/5">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <h3 className="text-base font-black text-ink uppercase tracking-tight">Your Cart is Empty</h3>
                <p className="text-ink/60 text-xs mt-1 max-w-[240px] mx-auto font-medium">
                  Browse our premium sweets, kova, halwa, and burfi, and add items to begin ordering!
                </p>
                <button
                  onClick={onClose}
                  className="mt-6 px-6 py-3 bg-accent hover:bg-accent/90 text-white rounded-full text-xs font-black tracking-widest uppercase transition-all shadow-md shadow-accent/20 cursor-pointer"
                >
                  Order Premium Sweets
                </button>
              </div>
            )}
          </div>

          {/* Checkout cost breakdown & button */}
          {cart.length > 0 && (
            <div className="bg-card border-t border-ink/5 p-6 space-y-4 shadow-xl">
              <div className="space-y-1.5 text-sm text-ink/70 font-semibold">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-ink font-bold">₹{subtotal}</span>
                </div>
                {/* Delivery fee row */}
                {deliveryMethod === 'delivery' && (
                  <div className="flex justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <span>Delivery Fee</span>
                      <span className="text-[10px] text-ink/60 bg-ink/5 px-1.5 py-0.5 rounded font-mono font-medium">
                        {totalWeightGrams >= 1000 ? `${(totalWeightGrams / 1000).toFixed(totalWeightGrams % 1000 === 0 ? 0 : 2)} kg` : `${totalWeightGrams}g`}
                      </span>
                    </div>
                    <span className="font-mono text-ink font-bold">₹{deliveryFee}</span>
                  </div>
                )}
                <div className="border-t border-ink/5 my-2 pt-2 flex justify-between text-base font-black text-ink uppercase">
                  <span>Grand Total</span>
                  <span className="font-mono text-accent text-lg">₹{total}</span>
                </div>
              </div>

              {/* Delivery rate card notification */}
              {deliveryMethod === 'delivery' && (
                <div className="bg-amber-500/10 text-amber-900 border border-amber-500/20 text-[11px] px-3 py-2 rounded-xl font-bold flex items-center justify-between">
                  <span>🚀 Delivery: 250g–1kg: ₹40 | 2kg: ₹80</span>
                </div>
              )}

              {/* Checkout CTA */}
              <button
                onClick={handleCheckoutClick}
                className="w-full flex items-center justify-center gap-2 py-4 bg-accent hover:bg-accent/90 text-white font-black tracking-widest uppercase text-sm transition-all shadow-lg shadow-accent/20 cursor-pointer rounded-full"
                id="cart-checkout-btn"
              >
                <span>Proceed to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
