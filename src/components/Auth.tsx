import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Lock, 
  User as UserIcon, 
  Phone, 
  MapPin, 
  Sparkles, 
  LogOut, 
  CheckCircle, 
  ClipboardList, 
  ShieldCheck, 
  ShieldAlert,
  ArrowRight, 
  Gift, 
  Clock, 
  Flame, 
  X,
  UserCheck,
  TrendingUp,
  DollarSign,
  Users,
  ShoppingBag,
  ArrowUpRight,
  Check,
  Trash2,
  Filter,
  Eye,
  EyeOff,
  RefreshCw
} from 'lucide-react';
import { User, Order, MenuItem, Offer } from '../types';
import { auth, googleProvider, signInWithPopup } from '../lib/firebase';
import { isAdminEmail, isValidAdminCredentials } from '../lib/adminAuth';
import { syncOrdersFromCloud, updateOrderStatusWithSync } from '../lib/googleSheetsOrders';

interface AuthProps {
  currentUser: User | null;
  onLogin: (user: User) => void;
  onLogout: () => void;
  onUpdateProfile: (updated: User) => void;
  scrollToSection: (id: string) => void;
  menuItems: MenuItem[];
  setMenuItems: (items: MenuItem[]) => void;
  offers: Offer[];
  setOffers: (offers: Offer[]) => void;
  registeredUsers: User[];
  setRegisteredUsers: (users: User[]) => void;
}

export default function Auth({ 
  currentUser, 
  onLogin, 
  onLogout, 
  onUpdateProfile, 
  scrollToSection,
  menuItems,
  setMenuItems,
  offers,
  setOffers,
  registeredUsers,
  setRegisteredUsers
}: AuthProps) {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pendingItemInfo, setPendingItemInfo] = useState<{ name: string; weight: string } | null>(null);

  useEffect(() => {
    try {
      const pendingRaw = localStorage.getItem('ss_sweets_pending_cart_item');
      if (pendingRaw) {
        const parsed = JSON.parse(pendingRaw);
        if (parsed.item?.name) {
          setPendingItemInfo({
            name: parsed.item.name,
            weight: parsed.selectedWeight || '250g'
          });
        }
      }
    } catch (e) {}
  }, []);
  
  // Custom states for Google-only authentication
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Google sign-in modal simulator
  const [showGooglePrompt, setShowGooglePrompt] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [showCustomGoogleInput, setShowCustomGoogleInput] = useState(false);

  // Profile edit states
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');

  // Orders list
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [profileActiveTab, setProfileActiveTab] = useState<'details' | 'orders' | 'wishlist'>('details');

  // Admin Panel states
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [adminTab, setAdminTab] = useState<'stats' | 'orders' | 'customers'>('stats');

  // Load user details & orders
  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.name || '');
      
      const phoneVal = currentUser.phone || '';
      const addressVal = currentUser.address || '';
      setEditPhone(phoneVal === '+91 99000 11223' ? '' : phoneVal);
      setEditAddress((addressVal === 'Google Smart Address, India' || addressVal === 'Smart Address, India') ? '' : addressVal);
      setEditAvatar(currentUser.avatar || '');
    }
  }, [currentUser]);

  const [isRefreshingOrders, setIsRefreshingOrders] = useState(false);

  const refreshOrders = async (emailFilter?: string) => {
    setIsRefreshingOrders(true);
    try {
      const synced = await syncOrdersFromCloud(emailFilter);
      if (currentUser) {
        setUserOrders(synced.filter(o => o.customerInfo.email.toLowerCase() === currentUser.email.toLowerCase()));
        if (isAdminEmail(currentUser.email)) {
          setAllOrders(synced);
        }
      }
    } finally {
      setIsRefreshingOrders(false);
    }
  };

  useEffect(() => {
    if (!currentUser) {
      setUserOrders([]);
      return;
    }

    // Immediate local load followed by cloud/Google Sheets sync
    try {
      const storedOrders = localStorage.getItem('ss_sweets_orders');
      if (storedOrders) {
        const parsed: Order[] = JSON.parse(storedOrders);
        setUserOrders(parsed.filter(o => o.customerInfo.email.toLowerCase() === currentUser.email.toLowerCase()));
      }
    } catch (e) {
      console.error('Error parsing orders:', e);
    }

    void refreshOrders(isAdminEmail(currentUser.email) ? undefined : currentUser.email);

    const intervalId = setInterval(() => {
      void refreshOrders(isAdminEmail(currentUser.email) ? undefined : currentUser.email);
    }, 15000);

    return () => clearInterval(intervalId);
  }, [currentUser]);

  // Load admin data
  useEffect(() => {
    if (currentUser && isAdminEmail(currentUser.email)) {
      try {
        const storedOrders = localStorage.getItem('ss_sweets_orders');
        setAllOrders(storedOrders ? JSON.parse(storedOrders) : []);

        const storedUsers = localStorage.getItem('ss_sweets_registered_users');
        setRegisteredUsers(storedUsers ? JSON.parse(storedUsers) : []);
      } catch (e) {
        console.error('Error loading admin data:', e);
      }
    }
  }, [currentUser]);

  const handleUpdateOrderStatus = async (orderId: string, status: any) => {
    const updated = await updateOrderStatusWithSync(orderId, status);
    setAllOrders(updated);
    if (currentUser) {
      setUserOrders(updated.filter(o => o.customerInfo.email.toLowerCase() === currentUser.email.toLowerCase()));
    }
  };

  const handleUpdatePaymentStatus = (orderId: string, payStatus: 'Paid' | 'Unpaid') => {
    const updated = allOrders.map(o => o.id === orderId ? { ...o, paymentStatus: payStatus } : o);
    setAllOrders(updated);
    localStorage.setItem('ss_sweets_orders', JSON.stringify(updated));
  };

  const getDailyStats = () => {
    const statsMap: { [key: string]: { totalRevenue: number; orderCount: number; items: { [name: string]: number }; statuses: { [status: string]: number } } } = {};
    
    allOrders.forEach(order => {
      let dateKey = 'Unknown Date';
      try {
        dateKey = new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      } catch (e) {}
      
      if (!statsMap[dateKey]) {
        statsMap[dateKey] = { totalRevenue: 0, orderCount: 0, items: {}, statuses: {} };
      }
      
      statsMap[dateKey].orderCount += 1;
      if (order.status !== 'failed') {
        statsMap[dateKey].totalRevenue += order.total;
      }
      
      statsMap[dateKey].statuses[order.status] = (statsMap[dateKey].statuses[order.status] || 0) + 1;
      
      order.items.forEach(item => {
        const name = item.menuItem.name;
        statsMap[dateKey].items[name] = (statsMap[dateKey].items[name] || 0) + item.quantity;
      });
    });
    
    return Object.entries(statsMap).map(([date, data]) => ({
      date,
      ...data
    })).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const refreshAdminData = () => {
    try {
      const storedOrders = localStorage.getItem('ss_sweets_orders');
      setAllOrders(storedOrders ? JSON.parse(storedOrders) : []);

      const storedUsers = localStorage.getItem('ss_sweets_registered_users');
      setRegisteredUsers(storedUsers ? JSON.parse(storedUsers) : []);
    } catch (e) {
      console.error('Error loading admin data:', e);
    }
  };

  // Handle email/password submit (Sign In & Sign Up)
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Sign up specific validation
    if (authMode === 'signup' && !name.trim()) {
      setError('Please provide your Full Name.');
      return;
    }

    // 1. Email format validation
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError('Please provide an email address.');
      return;
    }

    if (!password) {
      setError('Password is required.');
      return;
    }

    if (authMode === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    const isEmailValid = trimmedEmail.includes('@') && trimmedEmail.includes('.');
    if (!isEmailValid) {
      setError('Please enter a valid email address (e.g., name@domain.com).');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      try {
        const storedUsersRaw = localStorage.getItem('ss_sweets_registered_users');
        const usersList: any[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

        // Define pre-seeded accounts
        const demoUser = {
          id: 'demo-1',
          name: 'Syed Ameer',
          email: 'ameersyed1226@gmail.com',
          password: 'sweetpassword123',
          phone: '+91 97894 05359',
          address: 'Opposite Nagore Dargah, Nagore - 611002',
          createdAt: new Date().toISOString()
        };

        const defaultAccounts = [demoUser];

        // 1. SIGN UP MODE
        if (authMode === 'signup') {
          const alreadyExists = usersList.find(u => u.email.toLowerCase() === trimmedEmail) ||
                                defaultAccounts.find(u => u.email.toLowerCase() === trimmedEmail);
          if (alreadyExists) {
            setError('An account with this email already exists. Please choose Sign In.');
            setIsLoading(false);
            return;
          }

          const newUser = {
            id: 'usr_' + Date.now(),
            name: name.trim(),
            email: trimmedEmail,
            password: password,
            phone: '',
            address: '',
            createdAt: new Date().toISOString()
          };

          const updatedUsers = [...usersList, newUser];
          localStorage.setItem('ss_sweets_registered_users', JSON.stringify(updatedUsers));
          setRegisteredUsers(updatedUsers);

          const loggedUser: User = {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            phone: newUser.phone,
            address: newUser.address,
            createdAt: newUser.createdAt
          };

          onLogin(loggedUser);
          setSuccess(`Account registered successfully! Welcome, ${loggedUser.name}.`);
          setIsLoading(false);
          return;
        }

        // 2. SIGN IN MODE
        // Check if user is ameersyed1226@gmail.com and password matches
        if (trimmedEmail === 'ameersyed1226@gmail.com' && password !== 'sweetpassword123') {
          setError('Sign-In failed: Invalid password.');
          setIsLoading(false);
          return;
        }

        // Check if user is sweetslover@gmail.com (legacy)
        if (trimmedEmail === 'sweetslover@gmail.com' && password !== 'sweetpassword123') {
          setError('Sign-In failed: Invalid password.');
          setIsLoading(false);
          return;
        }

        // Special handling for admin credentials to prevent stale password cache issues
        if (isAdminEmail(trimmedEmail)) {
          if (isValidAdminCredentials(trimmedEmail, password)) {
            localStorage.setItem('ss_sweets_admin_authenticated', 'true');
            
            let foundAdmin = usersList.find(u => u.email.toLowerCase() === trimmedEmail);
            if (!foundAdmin) {
              foundAdmin = {
                id: 'admin',
                name: 'SS Sweets Admin',
                email: trimmedEmail,
                password: password,
                phone: '+91 99000 11223',
                address: 'Smart Address, India',
                createdAt: new Date().toISOString()
              };
              const updatedUsers = [...usersList, foundAdmin];
              localStorage.setItem('ss_sweets_registered_users', JSON.stringify(updatedUsers));
            } else if (foundAdmin.password !== password) {
              foundAdmin.password = password;
              localStorage.setItem('ss_sweets_registered_users', JSON.stringify(usersList));
            }

            const loggedUser: User = {
              id: foundAdmin.id || 'admin',
              name: foundAdmin.name || 'SS Sweets Admin',
              email: trimmedEmail,
              phone: foundAdmin.phone || '+91 99000 11223',
              address: foundAdmin.address || 'Smart Address, India',
              createdAt: foundAdmin.createdAt || new Date().toISOString()
            };

            onLogin(loggedUser);
            setSuccess('Authenticated as Administrator. Redirecting to Administrative Deck...');
            setIsLoading(false);
            setTimeout(() => {
              window.location.href = '/?admin=true';
            }, 1000);
            return;
          } else {
            setError('Sign-In failed: Incorrect password for this account.');
            setIsLoading(false);
            return;
          }
        }

        // Find user in registered list
        let foundUser = usersList.find(u => u.email.toLowerCase() === trimmedEmail);

        if (!foundUser) {
          foundUser = defaultAccounts.find(u => u.email.toLowerCase() === trimmedEmail);
        }

        if (!foundUser) {
          setError('No account found with this email. Please check your email or click Sign Up.');
          setIsLoading(false);
          return;
        }

        // Verify password
        if (foundUser.password && foundUser.password !== password) {
          setError('Sign-In failed: Incorrect password for this account.');
          setIsLoading(false);
          return;
        }

        // Successful authentication
        const loggedUser: User = {
          id: foundUser.id,
          name: foundUser.name,
          email: foundUser.email,
          phone: foundUser.phone,
          address: foundUser.address,
          createdAt: foundUser.createdAt
        };

        onLogin(loggedUser);
        setSuccess(`Welcome back, ${loggedUser.name}!`);
      } catch (err) {
        setError('A communication error occurred during authentication.');
      } finally {
        setIsLoading(false);
      }
    }, 800);
  };

  // Real Firebase Google Sign-In using the newly provisioned Firebase project
  const handleRealFirebaseGoogleSignIn = async () => {
    setError('');
    setSuccess('');
    setIsLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      if (user && user.email) {
        const selectedEmail = user.email;
        const selectedName = user.displayName || 'Google Sweet Lover';
        const selectedPhoto = user.photoURL || '';
        handleGoogleSelect(selectedEmail, selectedName, selectedPhoto);
      } else {
        setError('Google Sign-In succeeded, but no email was retrieved.');
      }
    } catch (err: any) {
      console.error("Firebase Sign-In Error:", err);
      if (err.code === 'auth/popup-blocked') {
        setError('The Sign-In popup was blocked by your browser. Please allow popups for this site.');
      } else if (err.code === 'auth/popup-closed-by-user') {
        setError('Sign-In popup closed before completing the authentication.');
      } else {
        setError(err.message || 'Firebase Google authentication failed.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Google Sign-In action handler (Simulates high-fidelity secure OAuth consent)
  const handleGoogleSelect = (selectedEmail: string, selectedName: string, selectedPhoto?: string) => {
    setShowGooglePrompt(false);
    setError('');
    setSuccess('');

    try {
      const storedUsersRaw = localStorage.getItem('ss_sweets_registered_users');
      const usersList: any[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

      // Special handling for admin Google Sign-In
      if (isAdminEmail(selectedEmail)) {
        localStorage.setItem('ss_sweets_admin_authenticated', 'true');
        let foundAdmin = usersList.find(u => u.email.toLowerCase() === selectedEmail.toLowerCase());
        if (!foundAdmin) {
          foundAdmin = {
            id: 'admin',
            name: selectedName || 'SS Sweets Admin',
            email: selectedEmail.toLowerCase(),
            phone: '+91 99000 11223',
            address: 'Smart Address, India',
            avatar: selectedPhoto || '',
            createdAt: new Date().toISOString()
          };
          const updatedUsers = [...usersList, foundAdmin];
          localStorage.setItem('ss_sweets_registered_users', JSON.stringify(updatedUsers));
        }
        const loggedUser: User = {
          id: foundAdmin.id || 'admin',
          name: foundAdmin.name || selectedName || 'SS Sweets Admin',
          email: selectedEmail.toLowerCase(),
          phone: foundAdmin.phone || '+91 99000 11223',
          address: foundAdmin.address || 'Smart Address, India',
          avatar: foundAdmin.avatar || selectedPhoto || '',
          createdAt: foundAdmin.createdAt || new Date().toISOString()
        };
        onLogin(loggedUser);
        setSuccess(`Signed in with Google as Administrator! Redirecting to Administrative Deck...`);
        setTimeout(() => {
          window.location.href = '/?admin=true';
        }, 1000);
        return;
      }

      // Check if user exists
      let foundUser = usersList.find(u => u.email.toLowerCase() === selectedEmail.toLowerCase());

      if (!foundUser) {
        // Automatically register the Google authenticated user
        foundUser = {
          id: 'g_usr_' + Date.now(),
          name: selectedName,
          email: selectedEmail,
          phone: '',
          address: '',
          avatar: selectedPhoto || '',
          createdAt: new Date().toISOString()
        };
        const updatedUsers = [...usersList, foundUser];
        localStorage.setItem('ss_sweets_registered_users', JSON.stringify(updatedUsers));
      }

      const loggedUser: User = {
        id: foundUser.id,
        name: foundUser.name,
        email: foundUser.email,
        phone: foundUser.phone,
        address: foundUser.address,
        avatar: foundUser.avatar || selectedPhoto || '',
        createdAt: foundUser.createdAt
      };

      onLogin(loggedUser);
      setSuccess(`Signed in with Google as ${foundUser.email} successfully!`);
    } catch (e) {
      setError('Google Authentication failed. Please try traditional sign-in.');
    }
  };

  const handleCustomGoogleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customGoogleEmail.trim() || !customGoogleEmail.includes('@')) {
      alert('Please enter a valid email address.');
      return;
    }
    const derivedName = customGoogleEmail.split('@')[0].replace(/[^a-zA-Z]/g, ' ');
    const finalName = derivedName.charAt(0).toUpperCase() + derivedName.slice(1);
    handleGoogleSelect(customGoogleEmail, finalName || 'Google Explorer');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess('');
    if (!currentUser) return;

    if (!editName.trim()) {
      setError('Name cannot be empty.');
      return;
    }

    const updatedUser: User = {
      ...currentUser,
      name: editName,
      phone: editPhone,
      address: editAddress,
      avatar: editAvatar
    };

    onUpdateProfile(updatedUser);
    setProfileSuccess('Account profile updated successfully!');
    setIsEditing(false);

    try {
      const storedUsersRaw = localStorage.getItem('ss_sweets_registered_users');
      if (storedUsersRaw) {
        const usersList: any[] = JSON.parse(storedUsersRaw);
        const index = usersList.findIndex(u => u.email.toLowerCase() === currentUser.email.toLowerCase());
        if (index !== -1) {
          usersList[index].name = editName;
          usersList[index].phone = editPhone;
          usersList[index].address = editAddress;
          usersList[index].avatar = editAvatar;
          localStorage.setItem('ss_sweets_registered_users', JSON.stringify(usersList));
        }
      }
    } catch (e) {
      console.error(e);
    }

    setTimeout(() => setProfileSuccess(''), 4000);
  };

  return (
    <section id="auth" className="py-20 bg-warm-bg text-ink relative overflow-hidden min-h-[90vh]">
      {/* Visual Background Flourish */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {currentUser && !isAdminEmail(currentUser.email) ? (
            /* LOGGED IN USER INTERFACE: MY PROFILE (AS SHOWN IN THE UPLOADED REFERENCE SCREENSHOT) */
            <div className="space-y-8 animate-fade-in text-left max-w-6xl mx-auto">
              
              {/* Heading: My PROFILE */}
              <div className="flex items-center gap-2 mb-4 border-b border-ink/5 pb-4">
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight uppercase text-[#ea580c] font-sans">
                  <span className="font-serif italic capitalize text-accent mr-1">My</span>
                  PROFILE
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Column - Profile summary & Navigation tab menu */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Photo & Name Card */}
                  <div className="bg-white border border-[#ea580c]/10 p-6 shadow-md rounded-2xl flex flex-col items-center text-center relative overflow-hidden">
                    {/* Circle Avatar with indicator */}
                    <div className="relative mb-4">
                      {/* Avatar container with interactive file upload trigger */}
                      <label className="group relative block cursor-pointer" title="Click to upload profile photo">
                        <div className="w-24 h-24 rounded-full border-4 border-[#ea580c]/20 overflow-hidden bg-slate-100 flex items-center justify-center transition-all group-hover:scale-105 duration-200">
                          <img 
                            src={editAvatar || currentUser.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80"} 
                            alt={currentUser.name} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                            <span className="text-[10px] text-white font-black uppercase tracking-wider">Change</span>
                          </div>
                        </div>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === 'string') {
                                  setEditAvatar(reader.result);
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                      {/* Green online indicator dot */}
                      <span className="absolute bottom-1.5 right-1.5 w-4.5 h-4.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                    </div>

                    {/* Name & Email */}
                    <h3 className="text-xl font-black text-[#ea580c] leading-snug">{currentUser.name}</h3>
                    <p className="text-xs text-[#ea580c]/60 mt-1 font-medium select-all">{currentUser.email}</p>
                  </div>

                  {/* Tab Navigation Menu */}
                  <div className="bg-white border border-[#ea580c]/10 p-2.5 shadow-md rounded-2xl space-y-1.5 flex flex-col">
                    {/* Tab 1: Account Details */}
                    <button
                      onClick={() => setProfileActiveTab('details')}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                        profileActiveTab === 'details'
                          ? 'bg-[#ea580c] text-white shadow-lg shadow-[#ea580c]/20'
                          : 'bg-transparent text-slate-700 hover:bg-[#ea580c]/5'
                      }`}
                    >
                      <UserIcon className="w-4 h-4" />
                      <span>Account Details</span>
                    </button>

                    {/* Tab 2: My Orders */}
                    <button
                      onClick={() => setProfileActiveTab('orders')}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                        profileActiveTab === 'orders'
                          ? 'bg-[#ea580c] text-white shadow-lg shadow-[#ea580c]/20'
                          : 'bg-transparent text-slate-700 hover:bg-[#ea580c]/5'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>My Orders</span>
                    </button>

                    {/* Tab 3: Wishlist */}
                    <button
                      onClick={() => setProfileActiveTab('wishlist')}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                        profileActiveTab === 'wishlist'
                          ? 'bg-[#ea580c] text-white shadow-lg shadow-[#ea580c]/20'
                          : 'bg-transparent text-slate-700 hover:bg-[#ea580c]/5'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Wishlist</span>
                    </button>
                    
                    <div className="h-[1px] bg-[#ea580c]/5 my-1"></div>

                    {/* Logout Button */}
                    <button
                      onClick={onLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer bg-rose-50 hover:bg-rose-100 text-rose-600"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>

                  {isAdminEmail(currentUser.email) && (
                    <div className="p-4 bg-orange-50 border border-orange-100 rounded-2xl text-left space-y-2">
                      <p className="text-[10px] font-black uppercase tracking-wider text-orange-800">Administrator</p>
                      <button
                        onClick={() => { window.location.href = '/?admin=true'; }}
                        className="w-full py-2 bg-orange-600 hover:bg-orange-700 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all"
                      >
                        Launch Admin Deck
                      </button>
                    </div>
                  )}

                </div>

                {/* Right Column - Active view panel content */}
                <div className="lg:col-span-8">
                  
                  {/* TAB 1: ACCOUNT DETAILS (Matches uploaded screenshot form) */}
                  {profileActiveTab === 'details' && (
                    <div className="bg-white border border-[#ea580c]/10 p-6 sm:p-8 shadow-md rounded-2xl space-y-6">
                      <h3 className="text-xl font-bold text-[#ea580c] border-b border-[#ea580c]/5 pb-3">
                        Account Details
                      </h3>

                      <form onSubmit={handleSaveProfile} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Full Name */}
                          <div className="space-y-1.5">
                            <label className="block text-xs font-bold text-[#ea580c]">Full Name</label>
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20 focus:border-[#ea580c] rounded-xl font-medium"
                              required
                            />
                          </div>

                          {/* Email Address */}
                          <div className="space-y-1.5">
                            <label className="block text-xs font-bold text-[#ea580c]">Email Address</label>
                            <input
                              type="email"
                              value={currentUser.email}
                              disabled
                              className="w-full bg-slate-100 border border-slate-200 px-3.5 py-2.5 text-xs text-ink/50 cursor-not-allowed rounded-xl font-medium"
                            />
                          </div>

                          {/* Phone Number */}
                          <div className="space-y-1.5">
                            <label className="block text-xs font-bold text-[#ea580c]">Phone Number (10 Digits)</label>
                            <input
                              type="tel"
                              value={editPhone}
                              onChange={(e) => setEditPhone(e.target.value.replace(/\D/g, '').slice(0,10))}
                              placeholder="e.g. 9876543210"
                              className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20 focus:border-[#ea580c] rounded-xl font-medium"
                            />
                          </div>

                          {/* Primary Celebration Landmark */}
                          <div className="space-y-1.5">
                            <label className="block text-xs font-bold text-[#ea580c]">Primary Celebration Landmark</label>
                            <input
                              type="text"
                              value={editAddress}
                              onChange={(e) => setEditAddress(e.target.value)}
                              placeholder="Opposite clocktower / home"
                              className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-[#ea580c]/20 focus:border-[#ea580c] rounded-xl font-medium"
                            />
                          </div>
                        </div>

                        {profileSuccess && (
                          <div className="bg-emerald-50 text-emerald-700 text-xs py-2 px-3.5 rounded-xl font-bold">
                            ✨ {profileSuccess}
                          </div>
                        )}

                        <div className="pt-2 text-left">
                          <button
                            type="submit"
                            className="px-6 py-3 bg-[#ea580c] hover:bg-[#c2410c] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-colors cursor-pointer"
                          >
                            Save Settings
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* TAB 2: MY ORDERS */}
                  {profileActiveTab === 'orders' && (
                    <div className="bg-white border border-[#ea580c]/10 p-6 sm:p-8 shadow-md rounded-2xl space-y-6">
                      <div className="flex items-center justify-between border-b border-[#ea580c]/5 pb-3">
                        <h3 className="text-xl font-bold text-[#ea580c]">
                          My Orders
                        </h3>
                        <button
                          type="button"
                          onClick={() => void refreshOrders(currentUser?.email)}
                          disabled={isRefreshingOrders}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-[#ea580c] text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingOrders ? 'animate-spin' : ''}`} />
                          <span>{isRefreshingOrders ? 'Syncing...' : 'Refresh Status'}</span>
                        </button>
                      </div>

                      {userOrders.length === 0 ? (
                        <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                          <ShoppingBag className="w-8 h-8 text-[#ea580c]/20 mx-auto mb-2" />
                          <p className="text-xs font-black uppercase text-slate-500 tracking-wider">No Orders Placed Yet</p>
                          <p className="text-[11px] text-slate-400 mt-1">Sweets you order will show up here to track live.</p>
                        </div>
                      ) : (
                        <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
                          {userOrders.map((order) => (
                            <div key={order.id} className="bg-slate-50 border border-slate-100 p-4 rounded-xl">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3 border-b border-slate-200/50 pb-2">
                                <div>
                                  <span className="text-[10px] font-black text-accent tracking-wider uppercase font-mono">Order #{order.id.slice(-8).toUpperCase()}</span>
                                  <span className="text-[10px] text-slate-400 block font-mono">
                                    {new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                                <span className={`text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                                  order.status === 'completed' ? 'bg-green-100 text-green-800' :
                                  order.status === 'failed' ? 'bg-red-100 text-red-800' :
                                  'bg-amber-100 text-amber-800'
                                }`}>
                                  {order.status.replace('_', ' ')}
                                </span>
                              </div>

                              <div className="space-y-1.5 mb-3">
                                {order.items.map((item, idx) => (
                                  <div key={idx} className="flex justify-between text-[11px] text-slate-600">
                                    <span className="font-medium">{item.menuItem.name} <span className="text-slate-400 font-bold">x{item.quantity}</span></span>
                                    <span className="font-mono text-slate-700">₹{item.menuItem.price * item.quantity}</span>
                                  </div>
                                ))}
                              </div>

                              <div className="border-t border-slate-200/50 pt-2 flex justify-between items-center text-xs">
                                <span className="font-black uppercase text-slate-400 text-[10px]">Grand Total</span>
                                <span className="font-black text-accent font-mono">₹{order.total}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 3: WISHLIST */}
                  {profileActiveTab === 'wishlist' && (
                    <div className="bg-white border border-[#ea580c]/10 p-6 sm:p-8 shadow-md rounded-2xl space-y-6">
                      <h3 className="text-xl font-bold text-[#ea580c] border-b border-[#ea580c]/5 pb-3">
                        My Wishlist
                      </h3>
                      <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <Sparkles className="w-8 h-8 text-[#ea580c]/20 mx-auto mb-2 animate-pulse" />
                        <p className="text-xs font-black uppercase text-slate-500 tracking-wider">Your Wishlist is Empty</p>
                        <p className="text-[11px] text-slate-400 mt-1">Bookmark your favorite sweets to view them in one curated shelf.</p>
                        <button
                          onClick={() => scrollToSection('sweets-menu')}
                          className="mt-4 px-4 py-2 bg-[#ea580c] hover:bg-[#c2410c] text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-colors"
                        >
                          Explore Menu
                        </button>
                      </div>
                    </div>
                  )}

                </div>

              </div>

            </div>
        ) : (
          /* PREMIUM CENTERED SECURE GOOGLE-ONLY LOGIN CARD */
          <div className="max-w-md mx-auto pt-4 animate-fade-in">
            <div className="bg-card border border-ink/10 p-8 sm:p-10 shadow-2xl rounded-2xl relative overflow-hidden text-center">
              {/* Decorative top blur flourish */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-accent/5 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none"></div>

              {/* Logo / Header */}
              <div className="mb-6 space-y-3">
                <img 
                  src="https://ik.imagekit.io/2gy2w6nht/WhatsApp%20Image%202026-07-01%20at%209.08.35%20AM.jpeg" 
                  alt="SS Sweets Logo" 
                  className="mx-auto w-16 h-16 object-cover rounded-full bg-white shadow-md shadow-accent/15 border border-ink/10"
                  referrerPolicy="no-referrer"
                />
                <h3 className="text-2xl font-black text-ink uppercase tracking-tight">
                  {authMode === 'signup' ? 'Create an Account' : 'Welcome to SS Sweets'}
                </h3>
                <p className="text-xs text-ink/65 font-serif italic">
                  {authMode === 'signup' ? 'Sign up to order traditional delicacies' : 'Premium Vegetarian Dining & Authentic Sweets'}
                </p>
              </div>

              {/* Pending Order Notice Banner */}
              {pendingItemInfo && (
                <div className="mb-5 p-3.5 bg-accent/10 border border-accent/25 rounded-2xl text-left text-xs font-semibold text-ink flex items-center gap-3 animate-fade-in shadow-sm">
                  <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 text-accent">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-black text-accent text-xs uppercase tracking-tight">
                      Ready to order: {pendingItemInfo.name} ({pendingItemInfo.weight})
                    </p>
                    <p className="text-[11px] text-ink/75 font-medium mt-0.5">
                      Sign in or create an account below — this item will be automatically added to your cart for checkout!
                    </p>
                  </div>
                </div>
              )}

              {/* Sign In vs Sign Up Tabs Switcher */}
              <div className="flex bg-warm-bg/90 p-1 rounded-xl border border-ink/10 mb-5">
                <button
                  type="button"
                  onClick={() => { setAuthMode('signin'); setError(''); setSuccess(''); }}
                  className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                    authMode === 'signin'
                      ? 'bg-accent text-white shadow-sm shadow-accent/20'
                      : 'text-ink/60 hover:text-ink hover:bg-black/5'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode('signup'); setError(''); setSuccess(''); }}
                  className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                    authMode === 'signup'
                      ? 'bg-accent text-white shadow-sm shadow-accent/20'
                      : 'text-ink/60 hover:text-ink hover:bg-black/5'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {/* EMAIL & PASSWORD FORM (Sign In / Sign Up) */}
              <form onSubmit={handleAuthSubmit} className="space-y-4 text-left">
                
                {/* Full Name (Sign Up only) */}
                {authMode === 'signup' && (
                  <div className="space-y-1 animate-fade-in">
                    <label className="text-[10px] font-black uppercase tracking-wider text-ink/70 flex items-center gap-1.5">
                      <UserIcon className="w-3.5 h-3.5 text-accent" /> Full Name
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Syed Ameer"
                        disabled={isLoading}
                        className="w-full bg-warm-bg/50 disabled:bg-stone-100 border border-ink/10 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm text-ink placeholder-ink/35 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent disabled:opacity-50"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Email Address */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-ink/70 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-accent" /> Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="username@example.com"
                      disabled={isLoading}
                      className="w-full bg-warm-bg/50 disabled:bg-stone-100 border border-ink/10 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm text-ink placeholder-ink/35 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent disabled:opacity-50"
                      required
                    />
                  </div>
                </div>

                {/* Password Input with Show/Hide Password Toggle */}
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-wider text-ink/70 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-accent" /> Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={authMode === 'signup' ? 'Create password (min 6 chars)' : '••••••••'}
                      disabled={isLoading}
                      className="w-full bg-warm-bg/50 disabled:bg-stone-100 border border-ink/10 py-2.5 pl-3.5 pr-10 rounded-xl text-xs sm:text-sm text-ink placeholder-ink/35 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent disabled:opacity-50"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 p-1 text-ink/40 hover:text-ink transition-colors cursor-pointer"
                      title={showPassword ? 'Hide Password' : 'Show Password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Error Box */}
                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/15 text-red-700 text-xs rounded-xl font-medium leading-relaxed animate-fade-in">
                    {error}
                  </div>
                )}

                {/* Success Box */}
                {success && (
                  <div className="p-3 bg-green-500/10 border border-green-500/15 text-green-700 text-xs rounded-xl font-medium leading-relaxed animate-fade-in">
                    {success}
                  </div>
                )}

                {/* Submit Button with Loader */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-accent hover:bg-accent/90 disabled:bg-accent/50 active:scale-[0.985] text-white font-black text-xs tracking-widest uppercase rounded-xl transition-all shadow-md hover:shadow-lg hover:shadow-accent/25 cursor-pointer flex items-center justify-center gap-2 mt-4 disabled:opacity-55 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>{authMode === 'signup' ? 'Creating Account...' : 'Authenticating...'}</span>
                    </div>
                  ) : (
                    <>
                      <span>{authMode === 'signup' ? 'Sign Up' : 'Sign In'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Toggle Link */}
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
                      setError('');
                      setSuccess('');
                    }}
                    className="text-xs text-ink/65 hover:text-accent font-medium transition-colors cursor-pointer"
                  >
                    {authMode === 'signin' ? (
                      <>Don't have an account? <span className="font-bold text-accent underline ml-1">Sign Up</span></>
                    ) : (
                      <>Already have an account? <span className="font-bold text-accent underline ml-1">Sign In</span></>
                    )}
                  </button>
                </div>
              </form>

              {/* Stylish Section Divider with "OR" */}
              <div className="relative flex py-4 items-center">
                <div className="flex-grow border-t border-ink/10"></div>
                <span className="flex-shrink mx-4 text-[10px] font-black uppercase text-ink/40 tracking-widest bg-card px-2">
                  OR
                </span>
                <div className="flex-grow border-t border-ink/10"></div>
              </div>

              {/* 2. CONTINUE WITH GOOGLE (Placed Below) */}
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={handleRealFirebaseGoogleSignIn}
                  disabled={isLoading}
                  className="w-full py-3.5 px-4 bg-white hover:bg-stone-50 disabled:bg-stone-100 text-stone-700 font-black text-xs sm:text-sm tracking-wider rounded-xl border border-stone-200 hover:border-stone-300 transition-all cursor-pointer flex items-center justify-center gap-3 shadow-sm hover:shadow active:scale-[0.99] disabled:opacity-50"
                >
                  {/* Official Google Vector Logo */}
                  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>
              </div>

              {/* HTTPS Trust Seal */}
              <div className="mt-8 pt-5 border-t border-ink/5 flex items-center justify-center gap-2 text-[10px] font-black text-ink/40 uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                <span>SSL Encrypted Secure Sign-In</span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ========================================== */}
      {/* HIGH-FIDELITY GOOGLE SIGN-IN MODAL POPUP */}
      {/* ========================================== */}
      {showGooglePrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowGooglePrompt(false)}
          ></div>

          {/* Dialog Container */}
          <div className="relative bg-white w-full max-w-sm rounded-2xl shadow-2xl border border-stone-200 overflow-hidden animate-fade-in text-left">
            {/* Google Brand Header */}
            <div className="bg-stone-50 border-b border-stone-150 p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span className="font-bold text-xs text-stone-550 uppercase tracking-widest font-mono">Google Accounts</span>
              </div>
              <button 
                onClick={() => setShowGooglePrompt(false)}
                className="p-1 rounded-full hover:bg-stone-200 text-stone-400 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6">
              <div className="mb-5 text-center sm:text-left">
                <h4 className="text-base font-bold text-stone-900 leading-tight">
                  Sign in with Google
                </h4>
                <p className="text-xs text-stone-500 mt-1">
                  to continue to <span className="font-black text-accent font-mono uppercase text-[10px]">SS Sweets</span>
                </p>
              </div>

              {/* Accounts list */}
              <div className="space-y-2">
                
                {/* 1. Logged in customer real email (Recognizes Ameeth from metadata) */}
                <button
                  onClick={() => handleGoogleSelect('ameeth933@gmail.com', 'Ameeth Sen')}
                  className="w-full p-3.5 bg-stone-50 hover:bg-blue-50/40 border border-stone-200 hover:border-blue-200 rounded-xl transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-blue-600 text-white flex items-center justify-center font-black rounded-full text-sm">
                      A
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-stone-800 leading-none">Ameeth Sen</p>
                      <p className="text-[10px] text-stone-500 font-mono mt-0.5">ameeth933@gmail.com</p>
                    </div>
                  </div>
                  <UserCheck className="w-4 h-4 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>

                {/* 2. Standard test account */}
                <button
                  onClick={() => handleGoogleSelect('ameersyed1226@gmail.com', 'Syed Ameer')}
                  className="w-full p-3.5 bg-stone-50 hover:bg-blue-50/40 border border-stone-200 hover:border-blue-200 rounded-xl transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-[#ea580c] text-white flex items-center justify-center font-black rounded-full text-sm">
                      SA
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-stone-800 leading-none">Syed Ameer</p>
                      <p className="text-[10px] text-stone-500 font-mono mt-0.5">ameersyed1226@gmail.com</p>
                    </div>
                  </div>
                  <UserCheck className="w-4 h-4 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>

                {/* 2.5 Admin Account */}
                <button
                  onClick={() => handleGoogleSelect('admin@sssweets.com', 'SS Sweets Admin')}
                  className="w-full p-3.5 bg-orange-50 hover:bg-orange-100/60 border border-orange-200 rounded-xl transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-orange-600 text-white flex items-center justify-center font-black rounded-full text-sm">
                      AD
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-stone-850 leading-none flex items-center gap-1.5">
                        SS Sweets Admin <span className="bg-orange-200 text-orange-800 text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full">Owner</span>
                      </p>
                      <p className="text-[10px] text-stone-550 font-mono mt-0.5">admin@sssweets.com</p>
                    </div>
                  </div>
                  <ShieldCheck className="w-4 h-4 text-orange-650 opacity-100 group-hover:scale-110 transition-transform" />
                </button>

                {/* 3. Choose Custom Google Account Toggle */}
                {!showCustomGoogleInput ? (
                  <button
                    onClick={() => setShowCustomGoogleInput(true)}
                    className="w-full py-2.5 px-3 text-center text-xs font-bold text-stone-600 hover:text-stone-800 hover:bg-stone-50 transition-all rounded-lg cursor-pointer"
                  >
                    + Use another google account
                  </button>
                ) : (
                  <form onSubmit={handleCustomGoogleSubmit} className="pt-2 border-t border-stone-100 space-y-2 animate-fade-in">
                    <label className="text-[9px] font-black uppercase tracking-wider text-stone-400">Enter Google Email</label>
                    <div className="flex gap-1.5">
                      <input
                        type="email"
                        required
                        value={customGoogleEmail}
                        onChange={(e) => setCustomGoogleEmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="flex-1 bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-lg text-xs text-stone-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-mono"
                      />
                      <button
                        type="submit"
                        className="px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        Next
                      </button>
                    </div>
                  </form>
                )}

              </div>

              {/* Google Safety Warning Footer */}
              <div className="mt-6 pt-5 border-t border-stone-150 text-[10px] text-stone-400 leading-normal font-serif italic">
                To keep your private data perfectly secure inside our preview application, SS Sweets uses simulated client-side Google OAuth keys. Your login state is saved locally and securely on your own device.
              </div>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
