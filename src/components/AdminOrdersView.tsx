import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  ClipboardList,
  Clock,
  Cloud,
  KeyRound,
  Loader2,
  LogOut,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { ORDER_STATUS_META } from '../utils/agencyLogic';
import { fetchWithTimeout } from '../utils/network';

type OrderStatus = 'new' | 'reviewing' | 'contacted' | 'completed';
type AdminAuthMode = 'env' | 'claimed' | 'unclaimed';

interface AdminOrderRecord {
  id: number;
  trackingCode: string;
  customerName: string;
  phone: string;
  businessName: string | null;
  websiteType: string;
  budget: string | null;
  description: string | null;
  source: string;
  status: OrderStatus;
  syncedToSupabase: boolean;
  createdAt: string;
}

interface AdminOrdersViewProps {
  onNavigate: (path: string) => void;
}

const STATUS_FILTER_OPTIONS: Array<{ value: 'all' | OrderStatus; label: string }> = [
  { value: 'all', label: 'همه سفارش‌ها' },
  { value: 'new', label: ORDER_STATUS_META.new.label },
  { value: 'reviewing', label: ORDER_STATUS_META.reviewing.label },
  { value: 'contacted', label: ORDER_STATUS_META.contacted.label },
  { value: 'completed', label: ORDER_STATUS_META.completed.label },
];

function formatPersianDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export default function AdminOrdersView({ onNavigate }: AdminOrdersViewProps) {
  // Keep admin session token in React memory only (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<AdminAuthMode | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [orders, setOrders] = useState<AdminOrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchWithTimeout('/api/admin/status', {}, 8_000)
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('Admin API unavailable');
        }
        return (await res.json()) as { mode?: AdminAuthMode };
      })
      .then((data) => {
        if (!active) return;
        setAuthMode(data.mode ?? 'claimed');
      })
      .catch(() => {
        if (!active) return;
        setAuthMode('claimed');
      });
    return () => {
      active = false;
    };
  }, []);

  const loadOrders = useCallback(async (sessionToken: string) => {
    setLoadingOrders(true);
    setOrdersError(null);
    try {
      const res = await fetchWithTimeout(
        '/api/admin/orders',
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
        10_000,
      );
      if (res.status === 401) {
        setToken(null);
        setAuthError('نشست مدیریت منقضی شده است. لطفاً دوباره وارد شوید.');
        return;
      }
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setOrdersError('سرویس مدیریت سرور در دسترس نیست.');
        return;
      }
      const data = (await res.json()) as {
        orders?: AdminOrderRecord[];
        error?: string;
      };
      if (!res.ok || !Array.isArray(data.orders)) {
        setOrdersError(data.error || 'خطا در دریافت لیست سفارش‌ها.');
        return;
      }
      setOrders(data.orders);
    } catch {
      setOrdersError('ارتباط با سرور برای دریافت سفارش‌ها برقرار نشد.');
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadOrders(token);
    }
  }, [token, loadOrders]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (authMode === 'unclaimed') {
      if (passcodeInput.trim().length < 6) {
        setAuthError('رمز عبور اولیه باید حداقل ۶ کاراکتر باشد.');
        return;
      }
      if (passcodeInput.trim() !== confirmPasscodeInput.trim()) {
        setAuthError('تکرار رمز عبور یکسان نیست.');
        return;
      }
    } else if (!passcodeInput.trim()) {
      setAuthError('لطفاً رمز عبور مدیر را وارد کنید.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint =
        authMode === 'unclaimed' ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetchWithTimeout(
        endpoint,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: passcodeInput.trim() }),
        },
        10_000,
      );

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setAuthError('سرور مدیریت در میزبانی استاتیک فعال نیست.');
        return;
      }

      const data = (await res.json()) as {
        success?: boolean;
        token?: string;
        error?: string;
      };

      if (!res.ok || !data.token) {
        setAuthError(data.error || 'احراز هویت با خطا مواجه شد.');
        return;
      }

      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setAuthMode('claimed');
      setToken(data.token);
    } catch {
      setAuthError('ارتباط با سرور احراز هویت برقرار نشد.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleStatusChange = async (orderId: number, newStatus: OrderStatus) => {
    if (!token) return;
    setUpdatingOrderId(orderId);
    setOrdersError(null);

    try {
      const res = await fetchWithTimeout(
        `/api/admin/orders/${orderId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        },
        10_000,
      );

      if (res.status === 401) {
        setToken(null);
        setAuthError('نشست شما منقضی شده است. لطفاً دوباره وارد شوید.');
        return;
      }

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setOrdersError('پاسخ نامعتبر از سرور مدیریت دریافت شد.');
        return;
      }

      const data = (await res.json()) as {
        success?: boolean;
        order?: AdminOrderRecord;
        error?: string;
      };

      if (!res.ok || !data.order) {
        setOrdersError(data.error || 'به‌روزرسانی وضعیت سفارش ناموفق بود.');
        return;
      }

      setOrders((prev) =>
        prev.map((item) => (item.id === orderId ? data.order! : item)),
      );
    } catch {
      setOrdersError('خطا در ارسال تغییر وضعیت به سرور.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const counts = useMemo(() => {
    const summary = {
      all: orders.length,
      new: 0,
      reviewing: 0,
      contacted: 0,
      completed: 0,
    };
    for (const order of orders) {
      summary[order.status] += 1;
    }
    return summary;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        order.trackingCode.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.toLowerCase().includes(q) ||
        (order.businessName ?? '').toLowerCase().includes(q) ||
        order.websiteType.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchTerm]);

  return (
    <section
      dir="rtl"
      className="relative pt-28 sm:pt-32 pb-20 px-4 sm:px-6 min-h-[82vh]"
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-xs text-purple-300 font-semibold mb-1">
              <ClipboardList className="w-4 h-4" />
              <span>داشبورد مدیریت ایرانویج</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              پنل مدیریت سفارش‌ها
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {token && (
              <>
                <button
                  type="button"
                  onClick={() => loadOrders(token)}
                  disabled={loadingOrders}
                  className="btn-dark-glass bg-black/65 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-white inline-flex items-center gap-2 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 text-purple-300 ${
                      loadingOrders ? 'animate-spin' : ''
                    }`}
                  />
                  <span>بروزرسانی</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setToken(null);
                    setOrders([]);
                  }}
                  className="btn-dark-glass bg-black/65 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-red-200 hover:border-red-400/50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>خروج</span>
                </button>
              </>
            )}

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="btn-dark-glass bg-black/65 px-4 py-2 rounded-full text-xs sm:text-sm font-medium text-white/90 inline-flex items-center gap-1.5"
            >
              <ArrowRight className="w-3.5 h-3.5 text-purple-300" />
              <span>صفحه اصلی</span>
            </a>
          </div>
        </div>

        {/* Auth Gate */}
        {!token ? (
          <div className="glass-featured-plan rounded-[28px] p-6 sm:p-9 max-w-md mx-auto bg-black/75 border border-purple-400/40">
            {authMode === null ? (
              <div className="flex items-center justify-center py-8 text-white/75 gap-2 text-sm">
                <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                <span>در حال بررسی وضعیت دسترسی...</span>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-600/25 border border-purple-400/40 flex items-center justify-center text-purple-300">
                  {authMode === 'unclaimed' ? (
                    <ShieldCheck className="w-6 h-6" />
                  ) : (
                    <KeyRound className="w-6 h-6" />
                  )}
                </div>

                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white mb-1">
                    {authMode === 'unclaimed'
                      ? 'تنظیم رمز عبور اولیه پنل مدیریت'
                      : 'ورود به پنل مدیریت سفارش‌ها'}
                  </h2>
                  <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                    {authMode === 'unclaimed'
                      ? 'برای محافظت از اطلاعات مشتریان، یک رمز عبور قوی (حداقل ۶ کاراکتر) برای دسترسی به پنل سفارش‌ها تعیین کنید.'
                      : 'برای مشاهده و تغییر وضعیت سفارش‌های ثبت‌شده، رمز عبور مدیریت را وارد نمایید.'}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="admin-passcode"
                    className="block text-xs text-white/80 mb-1.5"
                  >
                    رمز عبور مدیر
                  </label>
                  <input
                    id="admin-passcode"
                    type="password"
                    required
                    minLength={authMode === 'unclaimed' ? 6 : 1}
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    placeholder="••••••"
                    dir="ltr"
                    className="w-full rounded-xl bg-white/[0.06] border border-white/15 focus:border-purple-400 px-4 py-3 text-sm text-white text-left focus:outline-none font-latin"
                  />
                </div>

                {authMode === 'unclaimed' && (
                  <div>
                    <label
                      htmlFor="admin-passcode-confirm"
                      className="block text-xs text-white/80 mb-1.5"
                    >
                      تکرار رمز عبور مدیر
                    </label>
                    <input
                      id="admin-passcode-confirm"
                      type="password"
                      required
                      minLength={6}
                      value={confirmPasscodeInput}
                      onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                      placeholder="••••••"
                      dir="ltr"
                      className="w-full rounded-xl bg-white/[0.06] border border-white/15 focus:border-purple-400 px-4 py-3 text-sm text-white text-left focus:outline-none font-latin"
                    />
                  </div>
                )}

                {authError && (
                  <p
                    role="alert"
                    className="text-xs text-red-400 bg-red-500/10 border border-red-400/30 rounded-xl px-3.5 py-2"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="btn-purple-glow w-full py-3 rounded-full text-sm font-bold text-white flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {authSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>در حال بررسی...</span>
                    </>
                  ) : (
                    <span>
                      {authMode === 'unclaimed'
                        ? 'ثبت رمز و ورود به پنل'
                        : 'ورود به پنل سفارش‌ها'}
                    </span>
                  )}
                </button>
              </form>
            )}
          </div>
        ) : (
          <>
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
              <div className="glass-surface rounded-2xl p-4 border border-white/12">
                <span className="text-xs text-white/65 block mb-1">
                  کل سفارش‌ها
                </span>
                <span className="text-2xl font-extrabold text-white tabular-nums">
                  {counts.all.toLocaleString('fa-IR')}
                </span>
              </div>
              <div className="glass-surface rounded-2xl p-4 border border-purple-400/30">
                <span className="text-xs text-purple-200/85 block mb-1">
                  سفارش‌های جدید
                </span>
                <span className="text-2xl font-extrabold text-purple-300 tabular-nums">
                  {counts.new.toLocaleString('fa-IR')}
                </span>
              </div>
              <div className="glass-surface rounded-2xl p-4 border border-amber-400/25">
                <span className="text-xs text-amber-200/85 block mb-1">
                  در حال بررسی
                </span>
                <span className="text-2xl font-extrabold text-amber-300 tabular-nums">
                  {counts.reviewing.toLocaleString('fa-IR')}
                </span>
              </div>
              <div className="glass-surface rounded-2xl p-4 border border-emerald-400/25">
                <span className="text-xs text-emerald-200/85 block mb-1">
                  تماس / تکمیل‌شده
                </span>
                <span className="text-2xl font-extrabold text-emerald-300 tabular-nums">
                  {(counts.contacted + counts.completed).toLocaleString('fa-IR')}
                </span>
              </div>
            </div>

            {/* Filter + Search Bar */}
            <div className="glass-surface rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/12">
              <div className="flex flex-wrap items-center gap-2">
                {STATUS_FILTER_OPTIONS.map((opt) => {
                  const active = statusFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setStatusFilter(opt.value)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                        active
                          ? 'bg-purple-600/45 border-purple-400 text-white shadow-[0_0_16px_rgba(168,85,247,0.4)]'
                          : 'bg-white/[0.04] border-white/12 text-white/75 hover:border-white/30'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-72">
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="جست‌وجو نام، موبایل، کد پیگیری..."
                  aria-label="جست‌وجو در سفارش‌ها"
                  className="w-full rounded-full bg-white/[0.06] border border-white/15 focus:border-purple-400 pr-10 pl-4 py-2 text-xs sm:text-sm text-white placeholder:text-white/40 focus:outline-none"
                />
                <Search className="w-4 h-4 text-white/45 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {ordersError && (
              <p
                role="alert"
                className="text-xs sm:text-sm text-red-400 bg-red-500/10 border border-red-400/30 rounded-2xl px-4 py-3"
              >
                {ordersError}
              </p>
            )}

            {/* Orders List */}
            {loadingOrders && orders.length === 0 ? (
              <div className="glass-surface rounded-3xl p-10 text-center text-white/70 flex items-center justify-center gap-2 text-sm">
                <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
                <span>در حال بارگذاری سفارش‌ها...</span>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="glass-surface rounded-3xl p-10 text-center text-white/70 text-sm">
                هیچ سفارشی با این فیلتر یا عبارت جست‌وجو پیدا نشد.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const statusMeta = ORDER_STATUS_META[order.status];
                  return (
                    <article
                      key={order.id}
                      data-testid={`admin-order-card-${order.trackingCode}`}
                      className="glass-surface rounded-[24px] p-5 border border-white/12 hover:border-purple-400/35 transition-colors space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span
                              dir="ltr"
                              className="font-latin text-xs font-bold px-2.5 py-1 rounded-full bg-purple-600/20 border border-purple-400/40 text-purple-200"
                            >
                              {order.trackingCode}
                            </span>
                            <h2 className="text-base sm:text-lg font-extrabold text-white">
                              {order.customerName}
                            </h2>
                            <span
                              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
                            >
                              {statusMeta.label}
                            </span>
                          </div>

                          <p className="text-xs sm:text-sm font-semibold text-purple-300">
                            {order.websiteType}
                          </p>
                        </div>

                        {/* Inline Status Switcher */}
                        <div className="flex items-center gap-2">
                          <label
                            htmlFor={`status-select-${order.id}`}
                            className="text-xs text-white/60"
                          >
                            وضعیت:
                          </label>
                          <select
                            id={`status-select-${order.id}`}
                            value={order.status}
                            disabled={updatingOrderId === order.id}
                            onChange={(e) =>
                              handleStatusChange(
                                order.id,
                                e.target.value as OrderStatus,
                              )
                            }
                            className="rounded-full bg-[#120d19] border border-white/20 focus:border-purple-400 px-3.5 py-1.5 text-xs font-medium text-white focus:outline-none cursor-pointer disabled:opacity-60"
                          >
                            <option value="new">{ORDER_STATUS_META.new.label}</option>
                            <option value="reviewing">
                              {ORDER_STATUS_META.reviewing.label}
                            </option>
                            <option value="contacted">
                              {ORDER_STATUS_META.contacted.label}
                            </option>
                            <option value="completed">
                              {ORDER_STATUS_META.completed.label}
                            </option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-white/80">
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          <a
                            href={`tel:${order.phone}`}
                            dir="ltr"
                            className="font-latin hover:text-purple-300 transition-colors"
                          >
                            {order.phone}
                          </a>
                        </div>

                        <div className="flex items-center gap-2">
                          <Building2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          <span className="truncate">
                            {order.businessName || 'نام کسب‌وکار ثبت نشده'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Wallet className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          <span className="truncate">
                            {order.budget || 'بودجه مشخص نشده'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          <span>{formatPersianDate(order.createdAt)}</span>
                        </div>
                      </div>

                      {order.description && (
                        <div className="rounded-2xl bg-white/[0.04] border border-white/[0.07] px-4 py-3 text-xs sm:text-sm text-white/80 leading-relaxed">
                          {order.description}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/50">
                        <span>
                          منبع ثبت:{' '}
                          {order.source === 'service_page'
                            ? 'صفحه اختصاصی خدمت'
                            : 'فرم مشاوره صفحه اصلی'}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Cloud className="w-3.5 h-3.5" />
                          {order.syncedToSupabase
                            ? 'همگام‌سازی‌شده با Supabase'
                            : 'ذخیره‌شده در دیتابیس محلی سرور'}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
