import React, { useState, useEffect } from 'react';
import { CreditCard, QrCode, DollarSign, ShieldCheck, Lock, Smartphone, RefreshCw, CheckCircle2, Copy, Printer, Check, Star, X } from 'lucide-react';
import { CartItem, Order, MenuItem } from '../types';
import { calculateDeliveryFee } from '../data';

interface PaymentGatewayProps {
  isOpen: boolean;
  onClose: () => void;
  totalAmount: number;
  cart: CartItem[];
  deliveryMethod: 'delivery' | 'pickup';
  deliveryAddress: string;
  clearCart: () => void;
  menuItems: MenuItem[];
  setMenuItems: React.Dispatch<React.SetStateAction<MenuItem[]>> | ((items: MenuItem[]) => void);
}

export default function PaymentGateway({
  isOpen,
  onClose,
  totalAmount,
  cart,
  deliveryMethod,
  deliveryAddress,
  clearCart,
  menuItems,
  setMenuItems
}: PaymentGatewayProps) {
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'cash'>('card');
  const [loadingState, setLoadingState] = useState<'idle' | 'processing' | 'otp' | 'success'>('idle');
  const [loadingMessage, setLoadingMessage] = useState('');
  
  // Card Details State
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  
  // OTP State
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  
  // UPI State
  const [upiId, setUpiId] = useState('');
  const [upiCountdown, setUpiCountdown] = useState(120); // 2 minutes QR timer
  
  // Success Order State
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [orderProgress, setOrderProgress] = useState<'pending' | 'preparing' | 'on_the_way' | 'delivered'>('pending');

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (loadingState === 'success' && placedOrder) {
      // Simulate order delivery progress tracking
      timer = setInterval(() => {
        setOrderProgress((current) => {
          if (current === 'pending') return 'preparing';
          if (current === 'preparing') return 'on_the_way';
          if (current === 'on_the_way') return 'delivered';
          return 'delivered';
        });
      }, 15000); // 15 seconds per stage for testing speed
    }
    return () => clearInterval(timer);
  }, [loadingState, placedOrder]);


  // Format Card Number
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    value = value.slice(0, 16);
    const matches = value.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      setCardNumber(parts.join(' '));
    } else {
      setCardNumber(value);
    }
  };

  // Format Card Expiry
  const handleCardExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 2) {
      value = `${value.slice(0, 2)}/${value.slice(2, 4)}`;
    }
    setCardExpiry(value.slice(0, 5));
  };

  const validateCardDetails = () => {
    if (cardNumber.length < 19) return 'Please enter a valid 16-digit card number.';
    if (!cardName.trim()) return 'Please enter the cardholder name.';
    if (cardExpiry.length < 5) return 'Please enter a valid expiry date (MM/YY).';
    if (cardCvv.length < 3) return 'Please enter a valid 3-digit CVV.';
    return null;
  };

  const handleProcessPayment = () => {
    if (paymentMethod === 'card') {
      const error = validateCardDetails();
      if (error) {
        alert(error);
        return;
      }
      // Start Card Payment Simulation with OTP
      setLoadingState('processing');
      setLoadingMessage('Contacting your banking partner...');
      
      setTimeout(() => {
        setLoadingMessage('Authenticating secure transaction...');
        setTimeout(() => {
          setLoadingState('otp');
        }, 1500);
      }, 1500);

    } else if (paymentMethod === 'upi') {
      if (!upiId.includes('@') && !upiId.match(/^\d{10}$/)) {
        alert('Please enter a valid UPI ID (e.g. name@paytm) or a 10-digit registered mobile number.');
        return;
      }
      // Start UPI Simulation
      setLoadingState('processing');
      setLoadingMessage('Sending transaction request to your UPI App...');
      
      setTimeout(() => {
        setLoadingMessage('Waiting for customer authorization in mobile app...');
        setTimeout(() => {
          completeCheckout();
        }, 3000);
      }, 2000);

    } else {
      // Cash payment
      setLoadingState('processing');
      setLoadingMessage('Securing order slot and packing food...');
      
      setTimeout(() => {
        completeCheckout();
      }, 2000);
    }
  };

  const handleVerifyOtp = () => {
    if (otp.length < 6) {
      setOtpError('Please enter a valid 6-digit OTP code.');
      return;
    }
    setOtpError('');
    setLoadingState('processing');
    setLoadingMessage('Decrypting secure handshake and capturing payment...');
    
    setTimeout(() => {
      completeCheckout();
    }, 2500);
  };

  const completeCheckout = () => {
    const orderId = `SS-${Math.floor(100000 + Math.random() * 900000)}-IND`;
    
    // Attempt to load current user details from localStorage for a personalized order receipt
    let customerName = cardName || upiId || 'Valued Guest';
    let customerEmail = 'guest@sssweets.in';
    let customerPhone = '+91 98000 12345';
    let customerAddress = deliveryAddress;

    try {
      const checkoutDetailsRaw = localStorage.getItem('ss_sweets_checkout_details');
      if (checkoutDetailsRaw) {
        const parsedDetails = JSON.parse(checkoutDetailsRaw);
        customerName = parsedDetails.name || customerName;
        customerPhone = parsedDetails.phone || customerPhone;
        customerAddress = parsedDetails.address || customerAddress;
      }
      
      const activeUserRaw = localStorage.getItem('ss_sweets_current_user');
      if (activeUserRaw) {
        const parsed = JSON.parse(activeUserRaw);
        customerEmail = parsed.email || customerEmail;
      }
    } catch (e) {
      console.error('Error fetching active user for checkout:', e);
    }

    const newOrder: Order = {
      id: orderId,
      items: [...cart],
      customerInfo: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
        address: customerAddress,
        deliveryMethod: deliveryMethod
      },
      subtotal: cart.reduce((sum, item) => sum + ((item.pricePerUnit !== undefined ? item.pricePerUnit : item.menuItem.price) * item.quantity), 0),
      tax: 0,
      deliveryFee: calculateDeliveryFee(cart, deliveryMethod),
      total: totalAmount,
      paymentMethod: paymentMethod,
      status: 'pending',
      createdAt: new Date().toISOString() // Use standard ISO format for date sorting, format nicely on receipt display
    };

    // Save order in orders array in localStorage so the profile can read it
    try {
      const storedOrders = localStorage.getItem('ss_sweets_orders');
      const orderList = storedOrders ? JSON.parse(storedOrders) : [];
      localStorage.setItem('ss_sweets_orders', JSON.stringify([newOrder, ...orderList]));
    } catch (e) {
      console.error('Error saving order to localStorage:', e);
    }

    // Deduct stock for each cart item
    setMenuItems((prevItems) => {
      const updated = prevItems.map((item) => {
        const cartItem = cart.find((c) => c.menuItem.id === item.id);
        if (cartItem) {
          const qtyOrdered = cartItem.quantity;
          const stockType = item.stockType || 'pieces';
          const portionStr = (item.portionSize || '').toLowerCase().trim();
          
          let amountToDeduct = 0;
          if (stockType === 'weight') {
            if (portionStr.includes('kg')) {
              const match = portionStr.match(/([\d.]+)\s*kg/);
              const val = match ? parseFloat(match[1]) : 1;
              amountToDeduct = val * qtyOrdered;
            } else if (portionStr.includes('g') || portionStr.includes('gram')) {
              const match = portionStr.match(/([\d.]+)\s*(g|gram)/);
              const val = match ? parseFloat(match[1]) : 250;
              amountToDeduct = (val / 1000) * qtyOrdered;
            } else {
              amountToDeduct = 0.25 * qtyOrdered; // default 250g
            }
          } else {
            // pieces
            if (portionStr.includes('pc') || portionStr.includes('piece') || portionStr.includes('packet')) {
              const match = portionStr.match(/([\d.]+)\s*(pc|piece|packet)/);
              const val = match ? parseFloat(match[1]) : 1;
              amountToDeduct = val * qtyOrdered;
            } else {
              amountToDeduct = qtyOrdered; // default 1 piece per qty
            }
          }
          
          const currentStock = item.availableStock !== undefined ? item.availableStock : (stockType === 'weight' ? 10 : 100);
          const rawNewStock = currentStock - amountToDeduct;
          const newStock = Math.max(0, parseFloat(rawNewStock.toFixed(2))); // limit to 2 decimal places and min 0
          
          return {
            ...item,
            availableStock: newStock,
            // Once stock reaches 0, change available status to Sold Out automatically
            isAvailable: newStock > 0 ? (item.isAvailable !== false) : false
          };
        }
        return item;
      });
      
      try {
        localStorage.setItem('ss_sweets_menu_items', JSON.stringify(updated));
      } catch (e) {
        console.error('Error saving updated menu items after checkout stock deduction:', e);
      }
      
      return updated;
    });

    setPlacedOrder(newOrder);
    setLoadingState('success');
    clearCart();

    // Format WhatsApp order text for merchant number: +91 97894 05359
    try {
      const itemRows = newOrder.items.map(
        (item) => `• ${item.menuItem.name} (Qty: ${item.quantity}) - ₹${item.menuItem.price * item.quantity}`
      ).join('\n');

      const textMessage = `🍰 *NEW SWEET ORDER - SS SWEETS* 🍰\n\n` +
        `👤 *CUSTOMER DETAILS:*\n` +
        `• *Name:* ${customerName}\n` +
        `• *Phone:* ${customerPhone}\n` +
        `• *Address:* ${customerAddress}\n\n` +
        `🛍️ *ORDERED ITEMS:*\n${itemRows}\n\n` +
        `💵 *TOTAL AMOUNT:* ₹${totalAmount}\n` +
        `💳 *PAYMENT MODE:* Online Payment (Verified ✅)\n\n` +
        `Thank you for ordering with SS Sweets!`;

      const encodedText = encodeURIComponent(textMessage);
      const waLink = `https://wa.me/919789405359?text=${encodedText}`;
      
      // Auto-trigger WhatsApp dispatch in a new tab
      window.open(waLink, '_blank');
    } catch (err) {
      console.error('Failed to trigger automatic WhatsApp redirect:', err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Automatically trigger instant order creation when the modal opens, bypassing manual payment forms completely
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen) {
      setLoadingState('processing');
      setLoadingMessage('Securing your order slot and packing food...');
      
      timer = setTimeout(() => {
        completeCheckout();
      }, 1500); // 1.5 seconds loading state
    } else {
      setLoadingState('idle');
      setPlacedOrder(null);
      setOrderProgress('pending');
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 lg:p-8" id="payment-gateway-modal">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity" onClick={onClose} />

      {/* Main Modal Box */}
      <div className="relative bg-warm-bg border-4 border-ink max-w-lg w-full overflow-hidden text-ink shadow-[8px_8px_0px_0px_rgba(26,26,26,1)] z-10 rounded-none">
        
        {/* --- STAGE 1: IDLE CHOOSE PAYMENT METHOD --- */}
        {loadingState === 'idle' && (
          <div className="p-6 sm:p-8">
            <div className="flex justify-between items-center pb-4 border-b-2 border-ink mb-6">
              <div className="text-left">
                <span className="text-[10px] bg-accent border-2 border-ink text-white font-black tracking-widest uppercase px-2 py-0.5 rounded-none shadow-[1px_1px_0px_0px_rgba(26,26,26,1)]">
                  Secure Checkout
                </span>
                <h3 className="text-xl font-black uppercase text-ink mt-2">Payment Gateway</h3>
              </div>
              <button onClick={onClose} className="p-1 border-2 border-ink bg-card text-ink hover:text-warm-bg hover:bg-ink transition-colors rounded-none">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Price Detail */}
            <div className="bg-card border-2 border-ink rounded-none p-4 mb-6 flex justify-between items-center shadow-[3px_3px_0px_0px_rgba(26,26,26,1)]">
              <div className="text-left">
                <p className="text-xs text-ink/60 font-black uppercase tracking-wider">Order Total</p>
                <p className="text-[10px] text-ink/40 font-bold italic mt-0.5">
                  Includes {deliveryMethod === 'delivery' ? `Home Delivery (₹${calculateDeliveryFee(cart, deliveryMethod)})` : 'Store Pickup'} (No GST)
                </p>
              </div>
              <p className="text-2xl font-black font-mono text-accent">₹{totalAmount}</p>
            </div>

            {/* Payment Method selectors */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                onClick={() => setPaymentMethod('card')}
                className={`flex flex-col items-center justify-center p-3 rounded-none border-2 text-xs font-black gap-2 transition-all cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'bg-accent text-white border-ink shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]'
                    : 'bg-card text-ink border-ink hover:bg-ink hover:text-warm-bg'
                }`}
              >
                <CreditCard className="w-5 h-5" />
                <span>Card</span>
              </button>
              
              <button
                onClick={() => setPaymentMethod('upi')}
                className={`flex flex-col items-center justify-center p-3 rounded-none border-2 text-xs font-black gap-2 transition-all cursor-pointer ${
                  paymentMethod === 'upi'
                    ? 'bg-accent text-white border-ink shadow-[2px_2px_0px_0px_rgba(26,26,26,1)]'
                    : 'bg-card text-ink border-ink hover:bg-ink hover:text-warm-bg'
                }`}
              >
                <QrCode className="w-5 h-5" />
                <span>UPI / QR Code</span>
              </button>
            </div>

            {/* Payment Forms */}
            <div className="space-y-4 mb-8">
              {paymentMethod === 'card' && (
                <div className="space-y-3 animate-fade-in text-left">
                  <div>
                    <label className="block text-[10px] font-black text-ink uppercase tracking-widest mb-1">Card Number</label>
                    <div className="relative">
                      <CreditCard className="w-4 h-4 text-ink absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="4532 •••• •••• ••••"
                        className="w-full bg-card border-2 border-ink py-2.5 pl-10 pr-4 text-sm font-mono text-ink placeholder-ink/40 focus:outline-none focus:border-accent rounded-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-ink uppercase tracking-widest mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full bg-card border-2 border-ink py-2.5 px-4 text-sm text-ink placeholder-ink/40 focus:outline-none focus:border-accent rounded-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-black text-ink uppercase tracking-widest mb-1">Expiry Date</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={handleCardExpiryChange}
                        placeholder="MM/YY"
                        className="w-full bg-card border-2 border-ink py-2.5 px-4 text-sm font-mono text-ink placeholder-ink/40 text-center focus:outline-none focus:border-accent rounded-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-ink uppercase tracking-widest mb-1">CVV Security Code</label>
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                        placeholder="•••"
                        className="w-full bg-card border-2 border-ink py-2.5 px-4 text-sm font-mono text-ink placeholder-ink/40 text-center focus:outline-none focus:border-accent rounded-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div className="space-y-4 animate-fade-in text-center">
                  <div className="mx-auto w-36 h-36 bg-white p-3 border-2 border-ink flex flex-col justify-between shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] rounded-none">
                    {/* Simulated elegant static QR vector */}
                    <svg viewBox="0 0 100 100" className="w-full h-full text-ink">
                      <rect x="0" y="0" width="25" height="25" fill="currentColor" />
                      <rect x="5" y="5" width="15" height="15" fill="#fff" />
                      <rect x="9" y="9" width="7" height="7" fill="currentColor" />

                      <rect x="75" y="0" width="25" height="25" fill="currentColor" />
                      <rect x="80" y="5" width="15" height="15" fill="#fff" />
                      <rect x="84" y="9" width="7" height="7" fill="currentColor" />

                      <rect x="0" y="75" width="25" height="25" fill="currentColor" />
                      <rect x="5" y="80" width="15" height="15" fill="#fff" />
                      <rect x="9" y="84" width="7" height="7" fill="currentColor" />

                      <rect x="40" y="40" width="20" height="20" fill="currentColor" />
                      <rect x="45" y="45" width="10" height="10" fill="#fff" />

                      {/* Random QR bits */}
                      <rect x="35" y="0" width="10" height="5" fill="currentColor" />
                      <rect x="55" y="10" width="10" height="15" fill="currentColor" />
                      <rect x="30" y="50" width="5" height="10" fill="currentColor" />
                      <rect x="10" y="45" width="15" height="5" fill="currentColor" />
                      <rect x="65" y="65" width="10" height="5" fill="currentColor" />
                      <rect x="85" y="45" width="10" height="10" fill="currentColor" />
                      <rect x="60" y="85" width="15" height="5" fill="currentColor" />
                      <rect x="45" y="75" width="5" height="15" fill="currentColor" />
                    </svg>
                  </div>
                  <p className="text-[10px] text-ink/60 font-black uppercase tracking-wider">Scan QR Code using any UPI App (GPay, PhonePe, Paytm, BHIM) to pay instantly.</p>
                  
                  <div className="h-[2px] bg-ink/10 w-full" />

                  <div className="text-left">
                    <label className="block text-[10px] font-black text-ink uppercase tracking-widest mb-1">Or Enter Registered UPI ID</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. 9876543210@paytm or name@okaxis"
                      className="w-full bg-card border-2 border-ink py-2.5 px-4 text-sm text-ink placeholder-ink/40 focus:outline-none focus:border-accent rounded-none"
                    />
                  </div>
                </div>
              )}

              {paymentMethod === 'cash' && (
                <div className="bg-card border-2 border-ink p-5 text-center space-y-2 animate-fade-in shadow-[3px_3px_0px_0px_rgba(26,26,26,1)] rounded-none">
                  <DollarSign className="w-8 h-8 text-accent mx-auto" />
                  <h4 className="text-sm font-black text-ink uppercase tracking-wider">
                    {deliveryMethod === 'delivery' ? 'Cash on Delivery (COD)' : 'Pay on Restaurant Pickup'}
                  </h4>
                  <p className="text-xs text-ink/70 font-medium max-w-sm mx-auto leading-relaxed">
                    You can pay using Cash, UPI QR, or Card directly to our delivery executive (or at our takeaway billing counter when picking up) once your order is ready.
                  </p>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="space-y-4">
              <button
                onClick={handleProcessPayment}
                className="w-full py-4 bg-accent hover:bg-ink hover:text-white text-white font-black tracking-widest uppercase text-xs border-2 border-ink transition-all shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer rounded-none"
                id="gateway-pay-btn"
              >
                <Lock className="w-4 h-4" />
                <span>Pay ₹{totalAmount} Safely</span>
              </button>
              
              <div className="flex justify-center items-center gap-2 text-[10px] text-ink/60 font-black tracking-wider uppercase">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>SSL Encrypted • ISO 27001 Certified Gateway</span>
              </div>
            </div>
          </div>
        )}

        {/* --- STAGE 2: PROCESSING / SPINNER --- */}
        {loadingState === 'processing' && (
          <div className="p-12 text-center flex flex-col items-center justify-center min-h-[360px] space-y-6">
            <RefreshCw className="w-12 h-12 text-accent animate-spin" />
            <div className="space-y-2">
              <h4 className="text-base font-black uppercase tracking-wider text-ink">Securing Gateway Handshake</h4>
              <p className="text-accent font-black tracking-wider text-xs uppercase animate-pulse">{loadingMessage}</p>
            </div>
            <p className="text-[10px] text-ink/50 uppercase tracking-widest font-bold">Please do not refresh this page or close the window.</p>
          </div>
        )}

        {/* --- STAGE 3: OTP VERIFICATION --- */}
        {loadingState === 'otp' && (
          <div className="p-6 sm:p-8 animate-fade-in text-center text-ink">
            <Smartphone className="w-12 h-12 text-accent mx-auto mb-4" />
            <h3 className="text-lg font-black uppercase text-ink mb-2">Two-Factor Authentication</h3>
            <p className="text-ink/70 text-xs leading-relaxed max-w-sm mx-auto mb-6 font-semibold">
              A high-security secure verification code has been sent to your registered mobile number for card ending in <span className="font-mono font-black text-accent">{cardNumber.slice(-4)}</span>.
            </p>

            <div className="max-w-xs mx-auto mb-6 text-left">
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit OTP"
                className="w-full bg-card border-2 border-ink py-3 text-lg text-center font-mono text-accent tracking-[0.3em] placeholder-ink/20 focus:outline-none focus:border-accent font-extrabold rounded-none"
              />
              {otpError && (
                <p className="text-red-600 text-xs mt-2 font-black uppercase">{otpError}</p>
              )}
              <div className="flex justify-between items-center mt-3 text-xs text-ink/50 font-bold">
                <span>Ref: SS-OTP-993</span>
                <button 
                  onClick={() => alert('New OTP Sent successfully to your mobile!')} 
                  className="text-accent hover:underline font-black uppercase tracking-wider text-[11px]"
                >
                  Resend OTP Code
                </button>
              </div>
            </div>

            <button
              onClick={handleVerifyOtp}
              className="w-full py-3 bg-emerald-600 border-2 border-ink text-white font-black tracking-widest uppercase text-xs rounded-none transition-all shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 flex items-center justify-center gap-1.5 cursor-pointer"
              id="otp-verify-btn"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Verify and Authorize Payment</span>
            </button>
          </div>
        )}

        {/* --- STAGE 4: SUCCESS RECEIPT + TRACKER --- */}
        {loadingState === 'success' && placedOrder && (
          <div className="p-6 sm:p-8 space-y-6 text-left max-h-[85vh] overflow-y-auto bg-warm-bg">
            
            {/* Header Success Ring */}
            <div className="text-center space-y-2">
              <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
              <h3 className="text-2xl font-black text-ink uppercase tracking-wide">Order Placed Successfully!</h3>
              <p className="text-xs text-ink/60 font-semibold">Thank you for dining with SS Sweets & Restaurant!</p>
            </div>

            {/* WhatsApp Redirect Anchor Block */}
            <div className="bg-emerald-50 border-2 border-emerald-600 p-4 rounded-xl text-center space-y-2.5">
              <div className="flex items-center justify-center gap-2">
                <svg className="w-6 h-6 text-emerald-600 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.5-5.739-1.451L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.413 9.863-9.847.001-2.63-1.019-5.101-2.871-6.958C16.612 1.988 14.137 1.96 12.01 1.96c-5.437 0-9.863 4.414-9.866 9.849-.001 1.948.513 3.841 1.488 5.53l-.974 3.555 3.649-.957c1.611.879 3.294 1.34 4.75 1.346zm11.302-7.551c-.3-.149-1.774-.875-2.03-.969-.256-.093-.443-.14-.63.14-.187.281-.724.912-.887 1.099-.162.187-.325.21-.625.062-.3-.149-1.267-.467-2.414-1.493-.893-.797-1.496-1.78-1.672-2.08-.176-.3-.019-.462.131-.61.135-.133.3-.349.45-.523.15-.174.2-.299.3-.499.1-.2.05-.375-.025-.524-.075-.15-.63-1.52-.862-2.08-.227-.547-.457-.473-.63-.482-.162-.008-.349-.01-.536-.01-.187 0-.493.07-.751.355-.258.285-.985.962-.985 2.348 0 1.387 1.007 2.725 1.149 2.912.142.187 1.981 3.024 4.8 4.232.67.287 1.194.458 1.6.587.674.214 1.288.184 1.773.111.54-.081 1.774-.726 2.022-1.427.247-.7.247-1.3.173-1.427-.073-.127-.256-.2-.556-.35z" />
                </svg>
                <span className="text-xs font-black uppercase tracking-wider text-emerald-800">WhatsApp Dispatch Order</span>
              </div>
              <p className="text-[11px] text-stone-700 leading-relaxed max-w-sm mx-auto">
                Your order is secured! If you were not automatically redirected, click below to dispatch your order items directly to our official WhatsApp helpline at <strong>+91 97894 05359</strong>.
              </p>
              <a
                href={`https://wa.me/919789405359?text=${encodeURIComponent(
                  `🍰 *NEW SWEET ORDER - SS SWEETS* 🍰\n\n` +
                  `👤 *CUSTOMER DETAILS:*\n` +
                  `• *Name:* ${placedOrder.customerInfo.name}\n` +
                  `• *Phone:* ${placedOrder.customerInfo.phone}\n` +
                  `• *Address:* ${placedOrder.customerInfo.address}\n\n` +
                  `🛍️ *ORDERED ITEMS:*\n` +
                  placedOrder.items.map(item => {
                    const price = item.pricePerUnit !== undefined ? item.pricePerUnit : item.menuItem.price;
                    const weightStr = item.selectedWeight ? ` (${item.selectedWeight})` : '';
                    return `• ${item.menuItem.name}${weightStr} (Qty: ${item.quantity}) - ₹${price * item.quantity}`;
                  }).join('\n') +
                  (placedOrder.deliveryFee > 0 ? `\n🛵 *Delivery Fee:* ₹${placedOrder.deliveryFee}` : '') +
                  `\n\n💵 *TOTAL AMOUNT:* ₹${placedOrder.total}\n` +
                  `💳 *PAYMENT MODE:* Online Payment (Verified ✅)\n\n` +
                  `Thank you for ordering with SS Sweets!`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#25d366] hover:bg-[#20ba5a] text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md"
              >
                <span>Send Order details to 9789405359</span>
              </a>
            </div>

            {/* Done Actions */}
            <div className="flex justify-center pt-2">
              <button
                onClick={onClose}
                className="w-full max-w-xs px-6 py-3 bg-accent hover:bg-ink hover:text-white text-white rounded-none border-2 border-ink text-xs font-black tracking-widest uppercase cursor-pointer shadow-[4px_4px_0px_0px_rgba(26,26,26,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
              >
                Done
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
