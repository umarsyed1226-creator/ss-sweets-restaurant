import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  LayoutDashboard, 
  ArrowLeft, 
  Plus, 
  LogOut, 
  X, 
  Upload, 
  Trash2,
  Search,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Camera,
  RefreshCw,
  Ban,
  Radio,
  FileSpreadsheet,
  ExternalLink,
  ClipboardList,
  Phone,
  Mail,
  MapPin
} from 'lucide-react';
import { MenuItem, Order } from './types';
import AdminLogin from './components/AdminLogin';
import { isAdminEmail } from './lib/adminAuth';
import {
  GOOGLE_SHEET_URL,
  getGoogleSheetsWebAppUrl,
  setGoogleSheetsWebAppUrl,
  syncOrdersFromCloud,
  updateOrderStatusWithSync
} from './lib/googleSheetsOrders';
import { 
  subscribeToMenuUpdates, 
  updateProductImageSync, 
  toggleSoldOutSync, 
  deleteProductSync, 
  addProductWithImageSync,
  getInitialMenuItems 
} from './lib/syncService';
import { 
  compressAndOptimizeImage, 
  validateImageFile, 
  MAX_ORIGINAL_SIZE_BYTES,
  MAX_COMPRESSED_SIZE_BYTES,
  CompressionResult 
} from './lib/imageOptimizer';

export default function AdminApp() {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('ss_sweets_admin_authenticated') === 'true';
  });

  // Dynamic Live Store Items
  const [menuItems, setMenuItems] = useState<MenuItem[]>(getInitialMenuItems);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Loading & Processing States
  const [processingItemId, setProcessingItemId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'error'; text: string; subtext?: string } | null>(null);

  // Modal: Add New Product Image Only
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSweetName, setNewSweetName] = useState('');
  const [newSweetImageResult, setNewSweetImageResult] = useState<CompressionResult | null>(null);
  const [isCompressingNew, setIsCompressingNew] = useState(false);

  // Admin Page Switcher & Orders State
  const [activeAdminPage, setActiveAdminPage] = useState<'products' | 'orders'>('products');
  const [isOrdersModalOpen, setIsOrdersModalOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isSyncingOrders, setIsSyncingOrders] = useState(false);
  const [orderSearchTerm, setOrderSearchTerm] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | Order['status']>('all');
  const [webAppUrlInput, setWebAppUrlInput] = useState(() => getGoogleSheetsWebAppUrl());

  const handleSyncOrders = async () => {
    setIsSyncingOrders(true);
    try {
      const synced = await syncOrdersFromCloud();
      setOrders(synced);
    } finally {
      setIsSyncingOrders(false);
    }
  };

  useEffect(() => {
    void handleSyncOrders();
  }, []);

  useEffect(() => {
    if (!isOrdersModalOpen && activeAdminPage !== 'orders') return;
    const intervalId = setInterval(() => {
      void handleSyncOrders();
    }, 15000);
    return () => clearInterval(intervalId);
  }, [isOrdersModalOpen, activeAdminPage]);

  const handleSaveWebAppUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setGoogleSheetsWebAppUrl(webAppUrlInput);
    setFeedbackMessage({
      type: 'success',
      text: 'Google Sheets Sync URL Saved!',
      subtext: webAppUrlInput.trim() ? 'New orders and status updates will sync live with Google Sheets.' : 'Cleared Google Sheets Web App URL.'
    });
    void handleSyncOrders();
  };

  const handleAdminOrderStatusChange = async (orderId: string, status: Order['status']) => {
    const updated = await updateOrderStatusWithSync(orderId, status);
    setOrders(updated);
    setFeedbackMessage({
      type: 'success',
      text: `Order #${orderId.slice(-8).toUpperCase()} → ${status.replace('_', ' ').toUpperCase()}`,
      subtext: 'Updated locally and synced to Google Sheets.'
    });
  };

  // Hidden file input refs for card uploads
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  // Auto-dismiss feedback message after 5 seconds
  useEffect(() => {
    if (feedbackMessage) {
      const timer = setTimeout(() => {
        setFeedbackMessage(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [feedbackMessage]);

  // Real-time synchronization subscription
  useEffect(() => {
    const unsubscribe = subscribeToMenuUpdates((syncedItems) => {
      setMenuItems(syncedItems);
    });
    return () => unsubscribe();
  }, []);

  // Handle direct image upload for an existing sweet
  const handleImageFileChange = async (itemId: string, itemName: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input value so re-selecting same file triggers change
    e.target.value = '';

    // Step 1: Pre-validation (Format & 1MB limit)
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setFeedbackMessage({
        type: 'error',
        text: 'Image Validation Failed',
        subtext: validation.error
      });
      return;
    }

    // Step 2: Compression (Optimized to <= 80 KB)
    setProcessingItemId(itemId);
    try {
      const result = await compressAndOptimizeImage(file);

      // Step 3: Synchronize across Admin & User Panels + Firebase
      await updateProductImageSync(itemId, result.dataUrl, menuItems);

      setFeedbackMessage({
        type: 'success',
        text: `Image updated for "${itemName}"!`,
        subtext: `Original: ${result.originalSizeKb} KB ➔ Compressed: ${result.compressedSizeKb} KB (≤ 80 KB). Synced to User Panel!`
      });
    } catch (err: any) {
      setFeedbackMessage({
        type: 'error',
        text: 'Image Upload Failed',
        subtext: err.message || 'Could not process image.'
      });
    } finally {
      setProcessingItemId(null);
    }
  };

  // Handle Sold Out toggle (Instant synchronization)
  const handleToggleSoldOut = async (itemId: string, itemName: string, currentAvailable: boolean) => {
    const nextStatus = !currentAvailable;
    setProcessingItemId(itemId);
    try {
      await toggleSoldOutSync(itemId, nextStatus, menuItems);
      setFeedbackMessage({
        type: 'success',
        text: `Status updated for "${itemName}"`,
        subtext: nextStatus 
          ? 'Marked as IN STOCK. User Panel re-enabled.' 
          : 'Marked as SOLD OUT. Sold Out label active in User Panel.'
      });
    } catch (err: any) {
      setFeedbackMessage({
        type: 'error',
        text: 'Status update failed',
        subtext: err.message
      });
    } finally {
      setProcessingItemId(null);
    }
  };

  // Handle Delete (Instant synchronization)
  const handleDeleteProduct = async (itemId: string, itemName: string) => {
    if (!window.confirm(`Are you sure you want to delete "${itemName}" from the store catalogue? It will immediately disappear from the User Panel.`)) {
      return;
    }

    setProcessingItemId(itemId);
    try {
      await deleteProductSync(itemId, menuItems);
      setFeedbackMessage({
        type: 'success',
        text: `"${itemName}" deleted safely`,
        subtext: 'Removed from live store catalogue and User Panel.'
      });
    } catch (err: any) {
      setFeedbackMessage({
        type: 'error',
        text: 'Delete failed',
        subtext: err.message
      });
    } finally {
      setProcessingItemId(null);
    }
  };

  // Handle Add New Product with Image Only
  const handleAddNewImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    e.target.value = '';
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setFeedbackMessage({
        type: 'error',
        text: 'Validation Error',
        subtext: validation.error
      });
      return;
    }

    setIsCompressingNew(true);
    try {
      const result = await compressAndOptimizeImage(file);
      setNewSweetImageResult(result);
    } catch (err: any) {
      setFeedbackMessage({
        type: 'error',
        text: 'Compression Error',
        subtext: err.message
      });
    } finally {
      setIsCompressingNew(false);
    }
  };

  const handleSaveNewProductImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSweetImageResult) {
      setFeedbackMessage({
        type: 'error',
        text: 'Missing Image',
        subtext: 'Please select an image to upload.'
      });
      return;
    }

    try {
      await addProductWithImageSync(
        newSweetImageResult.dataUrl, 
        newSweetName || 'Special Sweet', 
        menuItems
      );

      setFeedbackMessage({
        type: 'success',
        text: 'New product image added successfully!',
        subtext: `Optimized to ${newSweetImageResult.compressedSizeKb} KB. Now visible in User Panel.`
      });

      setIsAddModalOpen(false);
      setNewSweetName('');
      setNewSweetImageResult(null);
    } catch (err: any) {
      setFeedbackMessage({
        type: 'error',
        text: 'Failed to add product',
        subtext: err.message
      });
    }
  };

  // Distinct categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    menuItems.forEach(item => {
      if (item.category) set.add(item.category.toLowerCase());
    });
    return Array.from(set);
  }, [menuItems]);

  // Filtered items
  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (item.description && item.description.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesCategory = selectedCategory === 'all' || item.category?.toLowerCase() === selectedCategory.toLowerCase();
      return matchesSearch && matchesCategory;
    });
  }, [menuItems, searchTerm, selectedCategory]);

  if (!isLoggedIn) {
    return <AdminLogin onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  const handleLogout = () => {
    localStorage.removeItem('ss_sweets_admin_authenticated');
    const storedUser = localStorage.getItem('ss_sweets_current_user');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (isAdminEmail(parsed.email)) {
          localStorage.removeItem('ss_sweets_current_user');
        }
      } catch (e) {}
    }
    setIsLoggedIn(false);
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-800 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      
      {/* Top Header - Compact on Mobile */}
      <header className="bg-white border-b border-orange-100 px-3 sm:px-6 py-2 sm:py-3.5 sticky top-0 z-40 shadow-xs flex justify-between items-center gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-7 h-7 sm:w-10 sm:h-10 bg-orange-600 rounded-lg sm:rounded-xl flex items-center justify-center text-white font-black text-[11px] sm:text-base shadow-sm shrink-0">
            SS
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-xl font-black tracking-tight text-slate-900 uppercase truncate">SS Sweets</h1>
            <p className="text-[9px] sm:text-xs text-orange-600 font-bold uppercase tracking-widest truncate flex items-center gap-1">
              <span className="hidden xs:inline">Admin Deck</span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-700 text-[8px] sm:text-[9px] font-black border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                Live
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            onClick={() => {
              setActiveAdminPage('orders');
              void handleSyncOrders();
            }}
            className="flex items-center gap-1 sm:gap-2 text-[10px] sm:text-xs font-black uppercase bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1.5 sm:px-4 sm:py-2.5 rounded-lg tracking-wider transition-colors duration-200 shadow-xs cursor-pointer"
            title="Open Order History & Google Sheets Sync"
          >
            <FileSpreadsheet className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Order History</span>
          </button>
          <button 
            onClick={() => { window.location.href = '/'; }}
            className="flex items-center gap-1 sm:gap-2 text-[10px] sm:text-xs font-black uppercase bg-slate-900 hover:bg-orange-600 text-white px-2 py-1.5 sm:px-4 sm:py-2.5 rounded-lg tracking-wider transition-colors duration-200 shadow-xs cursor-pointer"
            title="View Live User Store"
          >
            <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Store</span>
          </button>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-1 sm:gap-2 text-[10px] sm:text-xs font-black uppercase bg-red-600 hover:bg-red-700 text-white px-2 py-1.5 sm:px-4 sm:py-2.5 rounded-lg tracking-wider transition-colors duration-200 shadow-xs cursor-pointer"
            title="Log Out"
          >
            <LogOut className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Floating Notification Toast */}
      {feedbackMessage && (
        <div className="fixed top-20 right-4 z-50 max-w-md animate-fadeIn shadow-2xl rounded-2xl overflow-hidden border">
          <div className={`p-4 flex items-start gap-3 ${
            feedbackMessage.type === 'success' 
              ? 'bg-emerald-950 text-white border-emerald-500' 
              : 'bg-red-950 text-white border-red-500'
          }`}>
            {feedbackMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black uppercase tracking-wider">{feedbackMessage.text}</p>
              {feedbackMessage.subtext && (
                <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{feedbackMessage.subtext}</p>
              )}
            </div>
            <button 
              onClick={() => setFeedbackMessage(null)}
              className="text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Navigation Subheader - Page Switcher */}
      <nav className="bg-white border-b border-orange-100 sticky top-[45px] sm:top-[69px] z-30 shadow-xs px-3 sm:px-6">
        <div className="flex items-center justify-between py-1.5 sm:py-2 gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveAdminPage('products')}
              className={`flex items-center gap-1.5 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeAdminPage === 'products'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-orange-50 hover:text-orange-600'
              }`}
            >
              <Camera className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Product Manager</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveAdminPage('orders');
                void handleSyncOrders();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeAdminPage === 'orders'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Order History</span>
              {orders.filter((o) => o.status === 'pending').length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-amber-400 text-slate-900">
                  {orders.filter((o) => o.status === 'pending').length}
                </span>
              )}
            </button>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-bold text-slate-500">
            {activeAdminPage === 'products' ? (
              <>
                <span className="hidden sm:inline text-slate-400">Target: Max 1 MB ➔ ≤ 80 KB</span>
                <span>Total: <span className="font-mono text-orange-600 font-black">{menuItems.length}</span></span>
              </>
            ) : (
              <span>Orders: <span className="font-mono text-emerald-600 font-black">{orders.length}</span></span>
            )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex flex-1 flex-col pb-8 sm:pb-12">
        <main className="flex-1 p-2.5 sm:p-6 max-w-7xl mx-auto w-full">

          {activeAdminPage === 'orders' ? (
            <div className="space-y-4 sm:space-y-6 animate-fadeIn">
              {/* Order History Header & Google Sheets Controls */}
              <div className="bg-slate-900 rounded-2xl p-4 sm:p-6 text-white shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-widest font-extrabold text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full">
                      Google Sheets Sync
                    </span>
                    <span className="text-[10px] uppercase tracking-widest font-extrabold text-orange-400 bg-orange-950 px-2.5 py-0.5 rounded-full">
                      Live Orders
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight">
                    Customer Order History
                  </h2>
                  <p className="text-xs text-slate-300">
                    Orders placed by customers appear as <strong className="text-amber-300">Pending</strong>. Marking an order <strong className="text-emerald-300">Completed</strong> updates Google Sheets &amp; the customer&apos;s My Orders profile.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={GOOGLE_SHEET_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-black uppercase tracking-wider transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Google Sheet</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleSyncOrders()}
                    disabled={isSyncingOrders}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncingOrders ? 'animate-spin' : ''}`} />
                    <span>{isSyncingOrders ? 'Fetching...' : 'Fetch from Google Sheets'}</span>
                  </button>
                </div>
              </div>

              {/* Summary Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Total Orders</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{orders.length}</p>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-xs">
                  <p className="text-[10px] font-black uppercase tracking-wider text-amber-700">Pending Orders</p>
                  <p className="text-2xl font-black text-amber-800 mt-1">
                    {orders.filter((o) => o.status === 'pending').length}
                  </p>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-xs">
                  <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700">Completed Orders</p>
                  <p className="text-2xl font-black text-emerald-800 mt-1">
                    {orders.filter((o) => o.status === 'completed').length}
                  </p>
                </div>
                <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4 shadow-xs">
                  <p className="text-[10px] font-black uppercase tracking-wider text-orange-700">Total Revenue</p>
                  <p className="text-2xl font-black text-orange-800 mt-1 font-mono">
                    ₹{orders.reduce((sum, o) => sum + Number(o.total || 0), 0)}
                  </p>
                </div>
              </div>

              {/* Search & Status Filters */}
              <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearchTerm}
                    onChange={(e) => setOrderSearchTerm(e.target.value)}
                    placeholder="Search by Order ID, customer name, email, or phone..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 'pending', 'processing', 'out_for_delivery', 'completed', 'failed'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
                        orderStatusFilter === status
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {status.replace(/_/g, ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Orders List */}
              {(() => {
                const q = orderSearchTerm.trim().toLowerCase();
                const filteredOrders = orders.filter((order) => {
                  const matchesStatus = orderStatusFilter === 'all' || order.status === orderStatusFilter;
                  const matchesQuery =
                    !q ||
                    order.id.toLowerCase().includes(q) ||
                    order.customerInfo.name.toLowerCase().includes(q) ||
                    order.customerInfo.email.toLowerCase().includes(q) ||
                    order.customerInfo.phone.toLowerCase().includes(q);
                  return matchesStatus && matchesQuery;
                });

                if (filteredOrders.length === 0) {
                  return (
                    <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
                      <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                      <p className="text-sm font-black uppercase text-slate-600">No Orders Found</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Customer orders will appear here automatically once placed or fetched from Google Sheets.
                      </p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-3">
                    {filteredOrders.map((order) => (
                      <div
                        key={order.id}
                        className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="space-y-2 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-black font-mono text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                              #{order.id.slice(-8).toUpperCase()}
                            </span>
                            <span
                              className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                                order.status === 'completed'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : order.status === 'failed'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {order.status.replace(/_/g, ' ')}
                            </span>
                            <span className="text-[11px] text-slate-400 font-mono">
                              {new Date(order.createdAt).toLocaleString()}
                            </span>
                            <span className="text-xs font-black text-orange-600 font-mono ml-auto lg:ml-0">
                              ₹{order.total} ({order.paymentMethod.toUpperCase()})
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600">
                            <div className="flex items-center gap-1.5 truncate">
                              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="font-bold text-slate-800 truncate">{order.customerInfo.name}</span>
                              <span className="text-slate-400 truncate">({order.customerInfo.email})</span>
                            </div>
                            <div className="flex items-center gap-1.5 truncate">
                              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span>{order.customerInfo.phone || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-1.5 truncate">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              <span className="truncate">
                                {order.customerInfo.deliveryMethod === 'pickup'
                                  ? 'Store Pickup'
                                  : order.customerInfo.address || 'Delivery'}
                              </span>
                            </div>
                          </div>

                          <div className="bg-slate-50 rounded-xl px-3 py-2 text-xs text-slate-700 font-medium">
                            {order.items
                              .map((item) => {
                                const weight = item.selectedWeight ? ` (${item.selectedWeight})` : '';
                                return `${item.menuItem.name}${weight} x${item.quantity}`;
                              })
                              .join(' • ')}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {order.status !== 'completed' && (
                            <button
                              type="button"
                              onClick={() => void handleAdminOrderStatusChange(order.id, 'completed')}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Mark Completed</span>
                            </button>
                          )}
                          <select
                            value={order.status}
                            onChange={(e) =>
                              void handleAdminOrderStatusChange(order.id, e.target.value as Order['status'])
                            }
                            className={`px-3 py-2 rounded-xl text-xs font-black uppercase border cursor-pointer ${
                              order.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : order.status === 'failed'
                                ? 'bg-red-50 text-red-800 border-red-300'
                                : 'bg-amber-50 text-amber-800 border-amber-300'
                            }`}
                          >
                            <option value="pending">pending</option>
                            <option value="processing">processing</option>
                            <option value="out_for_delivery">out_for_delivery</option>
                            <option value="completed">completed</option>
                            <option value="failed">failed</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          ) : (
          <div className="space-y-3 sm:space-y-8 animate-fadeIn">
            
            {/* Top Banner Accent - Compact on Mobile */}
            <div className="bg-slate-900 rounded-xl sm:rounded-2xl p-3 sm:p-7 text-white relative overflow-hidden shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-3 sm:gap-6">
              <div className="space-y-1 sm:space-y-2 z-10 max-w-2xl">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-[9px] sm:text-[10px] uppercase tracking-widest font-extrabold text-orange-400 bg-orange-950 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full inline-block">
                    Admin
                  </span>
                  <span className="text-[9px] sm:text-[10px] uppercase tracking-widest font-extrabold text-emerald-400 bg-emerald-950 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full inline-block">
                    Live Sync
                  </span>
                </div>
                <h2 className="text-sm sm:text-2xl font-black tracking-tight leading-tight uppercase font-sans">
                  Store Products & Stock Control
                </h2>
                <p className="hidden sm:block text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Upload images (max 1 MB, auto-optimized to ≤ 80 KB). Toggle <strong>SOLD OUT</strong> or delete items with real-time automatic synchronization to the SSweets User Panel.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 z-10 w-full md:w-auto">
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="w-full md:w-auto text-[11px] sm:text-xs font-black uppercase bg-orange-600 hover:bg-orange-500 text-white px-3 py-2 sm:px-4 sm:py-3 rounded-lg sm:rounded-xl tracking-wider transition-all duration-200 flex items-center justify-center gap-1.5 shadow-md cursor-pointer hover:scale-105 active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Add Product Image</span>
                </button>
              </div>
              <div className="absolute right-0 top-0 w-80 h-full bg-gradient-to-l from-orange-500/10 to-transparent pointer-events-none" />
            </div>

            {/* Filter & Search Bar - Compact on Mobile */}
            <div className="bg-white p-2 sm:p-5 rounded-xl sm:rounded-2xl border border-orange-100/60 shadow-xs space-y-2 sm:space-y-4">
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-between items-stretch sm:items-center">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="Search sweets by name..."
                    className="w-full pl-8 pr-3 py-1.5 sm:py-2.5 text-xs sm:text-sm border border-orange-100 rounded-lg sm:rounded-xl focus:outline-none focus:border-orange-500 font-medium"
                  />
                  {searchTerm && (
                    <button 
                      onClick={() => setSearchTerm('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Category Pills */}
                <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pb-0.5 sm:pb-0 no-scrollbar">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                      selectedCategory === 'all'
                        ? 'bg-orange-600 text-white shadow-xs'
                        : 'bg-slate-50 text-slate-600 hover:bg-orange-50'
                    }`}
                  >
                    All ({menuItems.length})
                  </button>
                  {categories.map(cat => {
                    const count = menuItems.filter(i => i.category?.toLowerCase() === cat).length;
                    return (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                          selectedCategory === cat
                            ? 'bg-orange-600 text-white shadow-xs'
                            : 'bg-slate-50 text-slate-600 hover:bg-orange-50'
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Products Grid */}
            <div className="space-y-4">
              <div className="flex justify-between items-center px-1">
                <h3 className="text-sm sm:text-base font-black uppercase text-slate-900 tracking-tight">
                  {selectedCategory === 'all' ? 'All Live Products' : `${selectedCategory} Products`}
                  <span className="ml-2 text-xs font-bold text-orange-600 font-mono">({filteredItems.length})</span>
                </h3>
                <span className="text-[11px] text-slate-500">
                  Click <strong>Upload Image</strong> on any sweet to change its photo.
                </span>
              </div>

              {filteredItems.length === 0 ? (
                <div className="bg-white rounded-2xl border border-orange-100/50 p-12 text-center text-slate-400">
                  <p className="text-base font-bold text-slate-600 mb-1">No sweets match your criteria</p>
                  <p className="text-xs text-slate-400">Try adjusting your search terms or category filter.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-6">
                  {filteredItems.map(item => {
                    const isProcessing = processingItemId === item.id;
                    const isSoldOut = item.isAvailable === false;

                    return (
                      <div 
                        key={item.id} 
                        className={`flex flex-col rounded-xl sm:rounded-2xl border transition-all duration-300 overflow-hidden bg-white shadow-xs hover:shadow-lg ${
                          isSoldOut 
                            ? 'border-red-200 bg-red-50/10' 
                            : 'border-orange-100/70 hover:border-orange-300'
                        }`}
                      >
                        {/* Hidden file input for this sweet */}
                        <input 
                          type="file"
                          ref={el => fileInputRefs.current[item.id] = el}
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => handleImageFileChange(item.id, item.name, e)}
                        />

                        {/* Image Header with upload trigger */}
                        <div 
                          className="relative w-full h-28 xs:h-36 sm:h-48 bg-slate-100 overflow-hidden group cursor-pointer"
                          onClick={() => fileInputRefs.current[item.id]?.click()}
                          title="Click to upload new image"
                        >
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                              isSoldOut ? 'grayscale-30 brightness-90' : ''
                            }`}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80';
                            }}
                          />

                          {/* Sold Out Visual Overlay in Admin */}
                          {isSoldOut && (
                            <div className="absolute inset-0 bg-red-950/60 backdrop-blur-[1px] flex items-center justify-center z-10">
                              <span className="text-white border border-white font-black text-[10px] sm:text-sm tracking-widest uppercase px-2 py-0.5 sm:px-3 sm:py-1 rotate-[-8deg] rounded-md sm:rounded-lg shadow-xl animate-pulse bg-red-600/90">
                                SOLD OUT
                              </span>
                            </div>
                          )}

                          {/* Category Tag */}
                          <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-20">
                            <span className="text-[8px] sm:text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-slate-900/80 text-white backdrop-blur-xs shadow-xs">
                              {item.category || 'Sweet'}
                            </span>
                          </div>

                          {/* Hover Upload Overlay */}
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-1 text-white z-20">
                            <Camera className="w-5 h-5 sm:w-6 sm:h-6 text-orange-400 animate-bounce" />
                            <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider">Change Image</span>
                            <span className="hidden sm:inline text-[10px] text-slate-300 font-mono">Max 1 MB ➔ ≤ 80 KB</span>
                          </div>

                          {/* Loading spinner during compression & sync */}
                          {isProcessing && (
                            <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center gap-1.5 text-white z-30">
                              <RefreshCw className="w-5 h-5 sm:w-6 sm:h-6 text-orange-400 animate-spin" />
                              <span className="text-[10px] sm:text-xs font-bold">Syncing...</span>
                            </div>
                          )}
                        </div>

                        {/* Content Body - Compact on Mobile */}
                        <div className="p-2 sm:p-4 flex-1 flex flex-col justify-between space-y-2 sm:space-y-3">
                          <div className="space-y-0.5 sm:space-y-1">
                            <div className="flex items-start justify-between gap-1">
                              <h4 className="text-xs sm:text-sm font-black text-slate-900 leading-snug truncate" title={item.name}>
                                {item.name}
                              </h4>
                              <span className="text-[11px] sm:text-xs font-black text-orange-600 font-mono shrink-0">
                                ₹{item.price}
                              </span>
                            </div>
                            {item.description && (
                              <p className="hidden sm:block text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                                {item.description}
                              </p>
                            )}
                          </div>

                          {/* Image Upload Quick Button */}
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() => fileInputRefs.current[item.id]?.click()}
                            className="w-full flex items-center justify-center gap-1 py-1.5 px-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider rounded-lg sm:rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 transition-all cursor-pointer shadow-2xs hover:shadow-xs active:scale-98"
                          >
                            <Upload className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                            <span>Photo</span>
                          </button>

                          {/* Action Controls: Sold Out & Delete */}
                          <div className="pt-1.5 sm:pt-2 border-t border-slate-100 flex items-center justify-between gap-1 sm:gap-2">
                            {/* Sold Out Synchronizer Button */}
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleToggleSoldOut(item.id, item.name, !isSoldOut)}
                              className={`flex-1 flex items-center justify-center gap-1 text-[9px] sm:text-[11px] font-black uppercase py-1.5 px-1 sm:px-2.5 rounded-lg sm:rounded-xl transition-all cursor-pointer shadow-2xs active:scale-98 ${
                                isSoldOut 
                                  ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-600/20' 
                                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
                              }`}
                              title={isSoldOut ? 'Click to make Available' : 'Click to mark as Sold Out'}
                            >
                              {isSoldOut ? (
                                <>
                                  <Ban className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                  <span>SOLD OUT</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                  <span>IN STOCK</span>
                                </>
                              )}
                            </button>

                            {/* Delete Product Button */}
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleDeleteProduct(item.id, item.name)}
                              className="p-1 sm:p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg sm:rounded-xl transition-colors cursor-pointer"
                              title="Delete sweet from store and User Panel"
                            >
                              <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </button>
                          </div>

                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
          )}

        </main>
      </div>

      {/* MODAL: ADD PRODUCT IMAGE ONLY */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-orange-100 flex flex-col">
            <div className="px-6 py-4 bg-slate-900 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-orange-400" />
                <h3 className="text-sm font-black uppercase tracking-wider">
                  Add Product Image
                </h3>
              </div>
              <button 
                onClick={() => {
                  setIsAddModalOpen(false);
                  setNewSweetImageResult(null);
                  setNewSweetName('');
                }}
                className="p-1 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewProductImage} className="p-4 sm:p-6 space-y-3 sm:space-y-4 text-sm max-h-[80vh] overflow-y-auto">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Sweet / Product Name
                </label>
                <input 
                  type="text"
                  required
                  value={newSweetName}
                  onChange={e => setNewSweetName(e.target.value)}
                  placeholder="e.g. Special Ghee Halwa"
                  className="w-full border border-orange-200 rounded-xl px-3 py-2.5 focus:outline-none focus:border-orange-500 font-bold"
                />
              </div>

              {/* Upload Drop Zone */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Product Image (Max 1 MB)
                </label>
                <div 
                  className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-colors ${
                    newSweetImageResult
                      ? 'border-emerald-500 bg-emerald-50/20'
                      : 'border-orange-200 bg-orange-50/10 hover:bg-orange-50/30'
                  }`}
                  onClick={() => document.getElementById('new-product-file-input')?.click()}
                >
                  <input 
                    type="file"
                    id="new-product-file-input"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleAddNewImageSelect}
                  />

                  {isCompressingNew ? (
                    <div className="py-4 space-y-2">
                      <RefreshCw className="w-8 h-8 mx-auto text-orange-500 animate-spin" />
                      <p className="text-xs font-bold text-slate-600">Compressing & optimizing image to ≤ 80 KB...</p>
                    </div>
                  ) : newSweetImageResult ? (
                    <div className="space-y-3">
                      <img 
                        src={newSweetImageResult.dataUrl} 
                        alt="Preview" 
                        className="w-24 h-24 mx-auto rounded-xl object-cover border-2 border-emerald-500 shadow-md"
                      />
                      <div>
                        <p className="text-xs font-black text-emerald-700 flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Image Optimized (≤ 80 KB)</span>
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                          Original: {newSweetImageResult.originalSizeKb} KB ➔ <strong>{newSweetImageResult.compressedSizeKb} KB</strong>
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setNewSweetImageResult(null);
                          }}
                          className="text-[10px] text-red-500 hover:text-red-700 font-bold uppercase mt-2 hover:underline cursor-pointer"
                        >
                          Choose different image
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 space-y-1.5">
                      <Upload className="w-8 h-8 mx-auto text-orange-400" />
                      <p className="text-xs font-black text-slate-700">Click or drag image here</p>
                      <p className="text-[11px] text-slate-400">Supported: JPG, JPEG, PNG, WEBP (Max 1 MB)</p>
                      <p className="text-[10px] text-orange-600 font-bold">Auto-compressed to ≤ 80 KB before upload</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Requirement reminder */}
              <div className="p-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 leading-relaxed border border-slate-100">
                🔒 <strong>Zero extra details required:</strong> Image will be uploaded, optimized to ≤ 80 KB, and synced immediately to the User Panel with authentic SSweets styling.
              </div>

              <div className="pt-3 border-t border-orange-100 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setNewSweetImageResult(null);
                    setNewSweetName('');
                  }}
                  className="flex-1 py-3 text-xs font-bold uppercase border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newSweetImageResult || isCompressingNew}
                  className={`flex-1 py-3 text-xs font-black uppercase rounded-xl shadow-md transition-all cursor-pointer ${
                    !newSweetImageResult || isCompressingNew
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                      : 'bg-orange-600 hover:bg-orange-700 text-white'
                  }`}
                >
                  Add to Store
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Orders & Google Sheets Sync */}
      {isOrdersModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-emerald-100 relative max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                  <span>Orders & Google Sheets</span>
                </h2>
                <p className="text-[11px] text-slate-500 font-medium">Customer orders start as Pending; update to Completed here or in Google Sheets.</p>
              </div>
              <button
                onClick={() => setIsOrdersModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 mb-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <a
                  href={GOOGLE_SHEET_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-700 hover:text-emerald-800 underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open SS Sweets Orders Google Sheet</span>
                </a>
                <button
                  type="button"
                  onClick={() => void handleSyncOrders()}
                  disabled={isSyncingOrders}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-emerald-700 text-[11px] font-bold hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingOrders ? 'animate-spin' : ''}`} />
                  <span>{isSyncingOrders ? 'Syncing...' : 'Sync Now'}</span>
                </button>
              </div>

              <form onSubmit={handleSaveWebAppUrl} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={webAppUrlInput}
                  onChange={(e) => setWebAppUrlInput(e.target.value)}
                  placeholder="Paste Google Apps Script Web App URL (https://script.google.com/macros/s/.../exec)"
                  className="flex-1 bg-white border border-emerald-200 px-3 py-2 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black uppercase rounded-xl cursor-pointer shrink-0"
                >
                  Save URL
                </button>
              </form>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {orders.length === 0 ? (
                <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <p className="text-xs font-bold text-slate-500 uppercase">No orders found yet</p>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-900 font-mono">#{order.id.slice(-8).toUpperCase()}</span>
                        <span className="text-[11px] font-bold text-orange-600">₹{order.total}</span>
                      </div>
                      <p className="text-xs font-bold text-slate-700 truncate">{order.customerInfo.name} ({order.customerInfo.email})</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {order.items.map((i) => `${i.menuItem.name} x${i.quantity}`).join(', ')}
                      </p>
                    </div>
                    <select
                      value={order.status}
                      onChange={(e) => void handleAdminOrderStatusChange(order.id, e.target.value as Order['status'])}
                      className={`px-3 py-2 rounded-xl text-xs font-black uppercase border cursor-pointer ${
                        order.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : order.status === 'failed'
                          ? 'bg-red-100 text-red-800 border-red-300'
                          : 'bg-amber-100 text-amber-800 border-amber-300'
                      }`}
                    >
                      <option value="pending">pending</option>
                      <option value="processing">processing</option>
                      <option value="out_for_delivery">out_for_delivery</option>
                      <option value="completed">completed</option>
                      <option value="failed">failed</option>
                    </select>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
