import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Images,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Package,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  clearLocalAdminSession,
  getLocalAdminStatus,
  loginLocalAdmin,
} from '../../lib/adminAuth';
import { BRAND_LOGO_URL, BRAND_NAME } from '../../data/auraCatalog';
import { BOOTSTRAP_ADMIN_EMAIL, fetchAdminData } from '../../lib/storeService';
import type {
  AuraCollection,
  AuraCollectionSlug,
  AuraProduct,
  AuraProductImage,
} from '../../types/aura';
import type { NewsletterSubscriber, Order } from '../../types/store';
import { formatAuraPrice } from '../../utils/auraStore';
import { AURA_EASE, AuraRippleButton } from './AuraMotion';

interface AuraAdminPanelProps {
  open: boolean;
  adminEmail: string | null;
  isAdmin: boolean;
  products: AuraProduct[];
  collections: AuraCollection[];
  onClose: () => void;
  onAdminAuthenticated: (email: string) => void;
  onAdminSignedOut: () => void;
  onCreatePost: (post: AuraProduct) => void;
  onDeletePost: (productId: string) => void;
}

type AdminTab = 'overview' | 'posts' | 'orders';

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image'));
    reader.onload = () => {
      const result = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxSide = 1000;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function AuraAdminPanel({
  open,
  adminEmail,
  isAdmin,
  products,
  collections,
  onClose,
  onAdminAuthenticated,
  onAdminSignedOut,
  onCreatePost,
  onDeletePost,
}: AuraAdminPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<AdminTab>('overview');

  // Login-only server-backed admin sign-in state
  const [email, setEmail] = useState(BOOTSTRAP_ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Multi-angle bag post form state
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftCollection, setDraftCollection] =
    useState<Exclude<AuraCollectionSlug, 'all'>>('top-handle');
  const [draftPrice, setDraftPrice] = useState('');
  const [draftComparePrice, setDraftComparePrice] = useState('');
  const [draftTag, setDraftTag] = useState<'New' | 'Best Seller' | 'Limited Edition' | ''>('New');
  const [draftDesc, setDraftDesc] = useState('');
  const [draftImages, setDraftImages] = useState<AuraProductImage[]>([]);

  // Local store admin records (orders & newsletter subscribers)
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [recordsNotice, setRecordsNotice] = useState('');

  const syncConfiguredAdminEmail = useCallback(async () => {
    try {
      const status = await getLocalAdminStatus();
      if (status.adminEmail) {
        setEmail(status.adminEmail);
      }
    } catch {
      // Keep default pre-filled admin email; never switch to a create/setup screen.
    }
  }, []);

  const loadStoreRecords = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingRecords(true);
    setRecordsNotice('');
    try {
      const snap = await fetchAdminData();
      setOrders(snap.orders || []);
      setSubscribers(snap.subscribers || []);
    } catch {
      setRecordsNotice('Could not load store records right now. Local bag posts remain active.');
    } finally {
      setLoadingRecords(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (open && !isAdmin) {
      void syncConfiguredAdminEmail();
    }
  }, [open, isAdmin, syncConfiguredAdminEmail]);

  useEffect(() => {
    if (open && isAdmin) {
      void loadStoreRecords();
    }
  }, [open, isAdmin, loadStoreRecords]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleLocalAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError('Please enter a valid admin email address.');
      return;
    }
    if (!password) {
      setAuthError('Please enter your admin password.');
      return;
    }

    setSigningIn(true);
    setAuthError('');

    try {
      const session = await loginLocalAdmin(cleanEmail, password);
      setPassword('');
      onAdminAuthenticated(session.email);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Invalid admin email or password.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = () => {
    clearLocalAdminSession();
    setPassword('');
    setAuthError('');
    onAdminSignedOut();
  };

  const ingestFiles = async (files: FileList | File[]) => {
    const valid = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) return;
    setUploading(true);
    try {
      const converted = await Promise.all(
        valid.slice(0, 8).map(async (file, idx) => ({
          src: await readImageAsDataUrl(file),
          alt: `${draftName || `${BRAND_NAME} Bag`} angle ${draftImages.length + idx + 1}`,
          label: `Angle ${draftImages.length + idx + 1}`,
        }))
      );
      setDraftImages((prev) => [...prev, ...converted]);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      void ingestFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void ingestFiles(e.dataTransfer.files);
    }
  };

  const moveAngle = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= draftImages.length) return;
    setDraftImages((prev) => {
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const handlePublish = (e: FormEvent) => {
    e.preventDefault();
    if (draftImages.length === 0) return;
    const colObj = collections.find((c) => c.slug === draftCollection);
    const cleanName = draftName.trim() || `${BRAND_NAME} Bag #${products.length + 1}`;
    const priceNum = Number(draftPrice);
    const compareNum = Number(draftComparePrice);

    const newPost: AuraProduct = {
      id: `aura-post-${Date.now()}`,
      name: cleanName,
      slug: cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: colObj?.title || 'Handbags',
      collection: draftCollection,
      price: Number.isFinite(priceNum) && priceNum > 0 ? priceNum : 0,
      compareAtPrice:
        Number.isFinite(compareNum) && compareNum > priceNum && priceNum > 0
          ? compareNum
          : undefined,
      rating: 5.0,
      reviewCount: 1,
      tag: draftTag || undefined,
      image: draftImages[0].src,
      alternateImage: draftImages[1]?.src || draftImages[0].src,
      images: draftImages.map((img, i) => ({
        ...img,
        alt: `${cleanName} — angle ${i + 1}`,
        label: `Angle ${i + 1}`,
      })),
      imageAlt: cleanName,
      description:
        draftDesc.trim() ||
        `Multi-angle gallery post featuring ${draftImages.length} studio angle${
          draftImages.length > 1 ? 's' : ''
        }. Swipe or scroll sideways to inspect every view.`,
      fabric: 'Full-Grain Leather · Brushed Silver Hardware',
      colors: [{ name: 'Midnight Navy', hex: '#0B1F3A' }],
      sizes: ['One Size'],
      isNew: true,
      inStock: true,
      isUserUploaded: true,
    };

    onCreatePost(newPost);
    setDraftName('');
    setDraftPrice('');
    setDraftComparePrice('');
    setDraftDesc('');
    setDraftImages([]);
  };

  const totalAngles = products.reduce(
    (sum, p) => sum + (p.images?.length || (p.alternateImage ? 2 : 1)),
    0
  );

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-stretch justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#061224]/70 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="aura-admin-heading"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: AURA_EASE }}
            className="relative z-10 w-full max-w-5xl h-full bg-[#F0F5FB] text-[#0B1F3A] flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Top Midnight-Blue Header */}
            <div className="px-6 sm:px-8 py-5 bg-[#0B1F3A] text-white flex items-center justify-between border-b border-white/12 shrink-0">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-white overflow-hidden border border-white/25 flex items-center justify-center shrink-0">
                  <img
                    src={BRAND_LOGO_URL}
                    alt="ALPHA CARRY emblem"
                    className="w-full h-full object-cover scale-[1.26]"
                  />
                </span>
                <div>
                  <h2
                    id="aura-admin-heading"
                    className="font-display text-2xl font-medium tracking-[0.06em] text-white leading-none"
                  >
                    {BRAND_NAME} Admin
                  </h2>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#9EC4F0]">
                    {isAdmin
                      ? `Authorized · ${adminEmail || BOOTSTRAP_ADMIN_EMAIL}`
                      : 'Restricted Boutique Console'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 border border-white/20 text-[11px] uppercase tracking-[0.14em] text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close admin panel"
                  className="p-2 text-white/85 hover:text-[#9EC4F0] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            {!isAdmin ? (
              <div className="flex-1 overflow-y-auto flex items-center justify-center p-5 sm:p-10 bg-gradient-to-br from-[#0B1F3A] via-[#112A4E] to-[#1D4F91]">
                <div className="w-full max-w-md bg-[#F0F5FB] p-6 sm:p-10 shadow-2xl border border-white/25">
                  <div className="text-center">
                    <div className="mx-auto w-12 h-12 rounded-full bg-[#0B1F3A] text-white flex items-center justify-center">
                      <Lock className="w-5 h-5" strokeWidth={1.6} />
                    </div>
                    <h3 className="mt-4 font-display text-3xl font-medium text-[#0B1F3A]">
                      Admin Sign In
                    </h3>
                    <p className="mt-1.5 text-xs text-[#455B7A] leading-relaxed">
                      Sign in with your existing admin email and password to publish bags and review orders.
                    </p>
                  </div>

                  <form onSubmit={handleLocalAuthSubmit} className="mt-6 space-y-4">
                    <div>
                      <label
                        htmlFor="admin-email-input"
                        className="block text-[11px] uppercase tracking-[0.14em] text-[#0B1F3A] mb-1.5"
                      >
                        Admin Email
                      </label>
                      <input
                        id="admin-email-input"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setAuthError('');
                        }}
                        placeholder={BOOTSTRAP_ADMIN_EMAIL}
                        className="w-full bg-white border border-[#0B1F3A]/20 px-4 py-3 text-base sm:text-sm text-[#0B1F3A] focus:outline-none focus:border-[#1D4F91]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-password-input"
                        className="block text-[11px] uppercase tracking-[0.14em] text-[#0B1F3A] mb-1.5"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="admin-password-input"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          required
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setAuthError('');
                          }}
                          placeholder="Enter admin password"
                          className="w-full bg-white border border-[#0B1F3A]/20 px-4 pr-11 py-3 text-base sm:text-sm text-[#0B1F3A] focus:outline-none focus:border-[#1D4F91]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#455B7A] hover:text-[#0B1F3A] cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {authError && (
                      <p
                        role="alert"
                        className="p-3 bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed"
                      >
                        {authError}
                      </p>
                    )}

                    <AuraRippleButton
                      type="submit"
                      disabled={signingIn}
                      className="w-full py-3.5 bg-[#0B1F3A] text-white text-xs font-medium uppercase tracking-[0.16em] hover:bg-[#132E54] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {signingIn ? 'Signing In...' : 'Sign In to Admin Panel'}
                    </AuraRippleButton>
                  </form>

                  <p className="mt-5 text-[11px] text-center text-[#6980A0] leading-relaxed">
                    Authorized admin login only. Credentials are verified securely on the server.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                {/* Sidebar / Top Tabs */}
                <nav
                  aria-label="Admin sections"
                  className="md:w-56 bg-[#0E2342] text-white p-3 md:p-5 flex md:flex-col gap-2 overflow-x-auto shrink-0 border-b md:border-b-0 md:border-r border-white/10"
                >
                  {[
                    { id: 'overview' as AdminTab, label: 'Overview', icon: LayoutDashboard },
                    { id: 'posts' as AdminTab, label: 'Bag Posts', icon: Images },
                    { id: 'orders' as AdminTab, label: 'Orders & List', icon: ShoppingBag },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTab(item.id)}
                        className={`inline-flex items-center gap-2.5 px-4 py-3 text-xs uppercase tracking-[0.14em] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#1D4F91] text-white border border-white/20'
                            : 'text-[#C6DAF2] hover:bg-white/10 hover:text-white border border-transparent'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="sm:hidden inline-flex items-center gap-2 px-4 py-3 text-xs uppercase tracking-[0.14em] text-[#9EC4F0] hover:bg-white/10 whitespace-nowrap cursor-pointer ml-auto"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Out</span>
                  </button>
                </nav>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8">
                  {tab === 'overview' && (
                    <div className="space-y-8">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.22em] text-[#1D4F91] font-medium">
                          Boutique Summary
                        </p>
                        <h3 className="mt-1 font-display text-3xl font-medium text-[#0B1F3A]">
                          Dashboard Overview
                        </h3>
                      </div>

                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                          { label: 'Bag Posts', value: products.length, icon: Package },
                          { label: 'Angle Photos', value: totalAngles, icon: Images },
                          { label: 'Categories', value: collections.length, icon: LayoutDashboard },
                          {
                            label: 'Subscribers',
                            value: subscribers.length,
                            icon: Mail,
                          },
                        ].map((stat) => {
                          const Icon = stat.icon;
                          return (
                            <div
                              key={stat.label}
                              className="bg-white border border-[#0B1F3A]/12 p-5 aura-soft-shadow"
                            >
                              <Icon className="w-4 h-4 text-[#1D4F91]" />
                              <p className="mt-3 font-display text-4xl font-medium text-[#0B1F3A] tabular-nums">
                                {stat.value}
                              </p>
                              <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#455B7A]">
                                {stat.label}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="bg-[#E3ECF7] border border-[#0B1F3A]/12 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h4 className="font-display text-2xl font-medium text-[#0B1F3A]">
                            Ready to publish a new handbag post?
                          </h4>
                          <p className="mt-1 text-sm font-light text-[#314866]">
                            Upload multiple angles of one bag together to create a swipeable YouTube-style showcase card.
                          </p>
                        </div>
                        <AuraRippleButton
                          type="button"
                          onClick={() => setTab('posts')}
                          className="px-6 py-3 aura-gold-gradient text-white text-xs font-medium uppercase tracking-[0.16em] whitespace-nowrap cursor-pointer"
                        >
                          Manage Bag Posts
                        </AuraRippleButton>
                      </div>
                    </div>
                  )}

                  {tab === 'posts' && (
                    <div className="space-y-8">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.22em] text-[#1D4F91] font-medium">
                          Multi-Angle Uploader
                        </p>
                        <h3 className="mt-1 font-display text-3xl font-medium text-[#0B1F3A]">
                          Publish &amp; Manage Bag Posts
                        </h3>
                      </div>

                      <form
                        onSubmit={handlePublish}
                        className="bg-white border border-[#0B1F3A]/12 p-6 space-y-5 aura-soft-shadow"
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleFileChange}
                          className="sr-only"
                        />

                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragActive(true);
                          }}
                          onDragLeave={() => setDragActive(false)}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              fileInputRef.current?.click();
                            }
                          }}
                          className={`border border-dashed px-6 py-8 text-center transition-colors cursor-pointer ${
                            dragActive
                              ? 'border-[#1D4F91] bg-[#E3ECF7]'
                              : 'border-[#0B1F3A]/25 bg-[#F0F5FB] hover:border-[#1D4F91]'
                          }`}
                        >
                          <div className="mx-auto w-11 h-11 rounded-full aura-gold-gradient text-white flex items-center justify-center">
                            <Upload className="w-5 h-5" />
                          </div>
                          <p className="mt-3 font-display text-xl text-[#0B1F3A]">
                            {uploading
                              ? 'Optimizing angle photos...'
                              : 'Click or drag multiple angle photos of one bag'}
                          </p>
                          <p className="mt-1 text-xs text-[#455B7A]">
                            Up to 8 images per post. First image becomes the cover slide.
                          </p>
                        </div>

                        {draftImages.length > 0 && (
                          <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                            {draftImages.map((img, i) => (
                              <div
                                key={`admin-draft-${i}`}
                                className="relative w-28 aspect-[4/5] shrink-0 overflow-hidden bg-[#E3ECF7] border border-[#0B1F3A]/15"
                              >
                                <img
                                  src={img.src}
                                  alt={img.alt}
                                  className="w-full h-full object-cover"
                                />
                                <span className="absolute top-1.5 left-1.5 bg-[#0B1F3A]/85 text-white text-[10px] px-1.5 py-0.5 tabular-nums">
                                  #{i + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraftImages((prev) => prev.filter((_, idx) => idx !== i))
                                  }
                                  aria-label={`Remove angle ${i + 1}`}
                                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white text-[#0B1F3A] flex items-center justify-center cursor-pointer"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                                <div className="absolute inset-x-1 bottom-1 flex justify-between">
                                  <button
                                    type="button"
                                    disabled={i === 0}
                                    onClick={() => moveAngle(i, -1)}
                                    aria-label="Move angle left"
                                    className="w-6 h-6 bg-[#0B1F3A]/80 text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                                  >
                                    <ArrowLeft className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={i === draftImages.length - 1}
                                    onClick={() => moveAngle(i, 1)}
                                    aria-label="Move angle right"
                                    className="w-6 h-6 bg-[#0B1F3A]/80 text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                                  >
                                    <ArrowRight className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <input
                            type="text"
                            value={draftName}
                            onChange={(e) => setDraftName(e.target.value)}
                            placeholder="Bag name (e.g. Royal Sapphire Top-Handle)"
                            className="bg-[#F0F5FB] border border-[#0B1F3A]/18 px-4 py-2.5 text-sm text-[#0B1F3A] placeholder:text-[#6980A0] focus:outline-none focus:border-[#1D4F91]"
                          />
                          <select
                            value={draftCollection}
                            onChange={(e) =>
                              setDraftCollection(
                                e.target.value as Exclude<AuraCollectionSlug, 'all'>
                              )
                            }
                            className="bg-[#F0F5FB] border border-[#0B1F3A]/18 px-4 py-2.5 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#1D4F91]"
                          >
                            {collections.map((c) => (
                              <option key={c.id} value={c.slug}>
                                {c.title}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            min="0"
                            value={draftPrice}
                            onChange={(e) => setDraftPrice(e.target.value)}
                            placeholder="Price in USD (optional)"
                            className="bg-[#F0F5FB] border border-[#0B1F3A]/18 px-4 py-2.5 text-sm text-[#0B1F3A] placeholder:text-[#6980A0] focus:outline-none focus:border-[#1D4F91]"
                          />
                          <input
                            type="number"
                            min="0"
                            value={draftComparePrice}
                            onChange={(e) => setDraftComparePrice(e.target.value)}
                            placeholder="Compare-at price (optional)"
                            className="bg-[#F0F5FB] border border-[#0B1F3A]/18 px-4 py-2.5 text-sm text-[#0B1F3A] placeholder:text-[#6980A0] focus:outline-none focus:border-[#1D4F91]"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <select
                            value={draftTag}
                            onChange={(e) =>
                              setDraftTag(
                                e.target.value as 'New' | 'Best Seller' | 'Limited Edition' | ''
                              )
                            }
                            className="bg-[#F0F5FB] border border-[#0B1F3A]/18 px-4 py-2.5 text-sm text-[#0B1F3A] focus:outline-none focus:border-[#1D4F91]"
                          >
                            <option value="New">Tag: New</option>
                            <option value="Best Seller">Tag: Best Seller</option>
                            <option value="Limited Edition">Tag: Limited Edition</option>
                            <option value="">No Tag</option>
                          </select>
                          <input
                            type="text"
                            value={draftDesc}
                            onChange={(e) => setDraftDesc(e.target.value)}
                            placeholder="Short description (optional)"
                            className="sm:col-span-2 bg-[#F0F5FB] border border-[#0B1F3A]/18 px-4 py-2.5 text-sm text-[#0B1F3A] placeholder:text-[#6980A0] focus:outline-none focus:border-[#1D4F91]"
                          />
                        </div>

                        <AuraRippleButton
                          type="submit"
                          disabled={draftImages.length === 0}
                          className="px-7 py-3 aura-gold-gradient text-white text-xs font-medium uppercase tracking-[0.16em] hover:brightness-110 transition-all cursor-pointer disabled:opacity-45"
                        >
                          Publish Multi-Angle Post
                        </AuraRippleButton>
                      </form>

                      {/* Published Posts List */}
                      <div className="space-y-3">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#455B7A]">
                          Published Posts ({products.length})
                        </h4>
                        {products.length === 0 ? (
                          <div className="p-8 bg-white border border-[#0B1F3A]/10 text-center text-sm text-[#455B7A]">
                            No bag posts published yet. Upload photos above to populate your storefront.
                          </div>
                        ) : (
                          <div className="divide-y divide-[#0B1F3A]/10 bg-white border border-[#0B1F3A]/12">
                            {products.map((p) => (
                              <div
                                key={p.id}
                                className="p-4 flex items-center gap-4"
                              >
                                <img
                                  src={p.image}
                                  alt={p.name}
                                  className="w-14 h-16 object-cover bg-[#E3ECF7] shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="font-display text-lg font-medium text-[#0B1F3A] truncate">
                                    {p.name}
                                  </p>
                                  <p className="text-xs text-[#455B7A]">
                                    {p.category} · {p.images?.length || 1} angle
                                    {(p.images?.length || 1) === 1 ? '' : 's'} ·{' '}
                                    {p.price > 0 ? formatAuraPrice(p.price) : 'Price on request'}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => onDeletePost(p.id)}
                                  aria-label={`Delete ${p.name}`}
                                  className="p-2 text-[#6980A0] hover:text-red-700 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {tab === 'orders' && (
                    <div className="space-y-8">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.22em] text-[#1D4F91] font-medium">
                            Local Store Records
                          </p>
                          <h3 className="mt-1 font-display text-3xl font-medium text-[#0B1F3A]">
                            Orders &amp; Newsletter
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => void loadStoreRecords()}
                          disabled={loadingRecords}
                          className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#0B1F3A]/20 bg-white text-xs uppercase tracking-[0.12em] text-[#0B1F3A] hover:border-[#1D4F91] cursor-pointer disabled:opacity-60"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${loadingRecords ? 'animate-spin' : ''}`} />
                          <span>Refresh</span>
                        </button>
                      </div>

                      {recordsNotice && (
                        <p className="p-3.5 bg-[#DCE7F5] border border-[#1D4F91]/25 text-xs text-[#0B1F3A]">
                          {recordsNotice}
                        </p>
                      )}

                      <div className="space-y-3">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#455B7A]">
                          Recent Orders ({orders.length})
                        </h4>
                        {orders.length === 0 ? (
                          <div className="p-6 bg-white border border-[#0B1F3A]/10 text-sm text-[#455B7A]">
                            No orders recorded yet.
                          </div>
                        ) : (
                          <div className="divide-y divide-[#0B1F3A]/10 bg-white border border-[#0B1F3A]/12">
                            {orders.map((ord) => (
                              <div key={ord.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                                <div className="min-w-0">
                                  <p className="font-medium text-[#0B1F3A] truncate">
                                    {ord.orderNumber || ord.id} · {ord.customerName}
                                  </p>
                                  <p className="text-xs text-[#455B7A] truncate">
                                    {ord.customerEmail} · {ord.status}
                                  </p>
                                </div>
                                <span className="font-medium text-[#0B1F3A] tabular-nums shrink-0">
                                  {formatAuraPrice(ord.total || 0)}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#455B7A]">
                          Newsletter Subscribers ({subscribers.length})
                        </h4>
                        {subscribers.length === 0 ? (
                          <div className="p-6 bg-white border border-[#0B1F3A]/10 text-sm text-[#455B7A]">
                            No newsletter subscribers yet.
                          </div>
                        ) : (
                          <div className="divide-y divide-[#0B1F3A]/10 bg-white border border-[#0B1F3A]/12">
                            {subscribers.map((sub) => (
                              <div key={sub.id} className="px-4 py-3 text-sm text-[#0B1F3A] flex items-center justify-between">
                                <span className="truncate">{sub.email}</span>
                                <Mail className="w-3.5 h-3.5 text-[#1D4F91] shrink-0" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
