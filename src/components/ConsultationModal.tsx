import { useState, useRef, useEffect, type FormEvent } from 'react';
import {
  X,
  Phone,
  Send,
  Instagram,
  MessageCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { IRANVIJ_BRAND, PRICING_PLANS } from '../data/iranvijData';
import { submitOrderToSupabase } from '../services/supabaseService';
import {
  createSubmissionFingerprint,
  isDuplicateSubmission,
  validateConsultationForm,
} from '../utils/agencyLogic';

interface ConsultationModalProps {
  isOpen: boolean;
  selectedPlan: string;
  onClose: () => void;
}

export function ConsultationModal({
  isOpen,
  selectedPlan,
  onClose,
}: ConsultationModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [plan, setPlan] = useState(selectedPlan || 'پلن حرفه‌ای');
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState<{ name?: string; phone?: string }>(
    {},
  );
  const [submittingForm, setSubmittingForm] = useState(false);
  const [submitSuccessId, setSubmitSuccessId] = useState<string | null>(null);
  const [submitServerError, setSubmitServerError] = useState<string | null>(null);

  const isSubmittingRef = useRef(false);
  const lastSubmittedRef = useRef<{
    fingerprint: string;
    timestampMs: number;
  } | null>(null);

  useEffect(() => {
    if (selectedPlan) {
      setPlan(selectedPlan);
    }
  }, [selectedPlan]);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || submittingForm) return;

    setSubmitServerError(null);
    const validation = validateConsultationForm({ name, phone, plan, notes });
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    const fingerprint = createSubmissionFingerprint({ name, phone, plan, notes });
    const nowMs = Date.now();
    if (isDuplicateSubmission(lastSubmittedRef.current, fingerprint, nowMs)) {
      setSubmitServerError(
        'درخواست مشابهی همین الان ثبت شده است. لطفاً چند لحظه صبر کنید.',
      );
      return;
    }

    setFormErrors({});
    isSubmittingRef.current = true;
    setSubmittingForm(true);

    try {
      const result = await submitOrderToSupabase({ name, phone, plan, notes });
      if (!result.success) {
        setSubmitServerError(
          result.error || 'خطا در ثبت درخواست. لطفاً دوباره تلاش کنید.',
        );
      } else {
        lastSubmittedRef.current = { fingerprint, timestampMs: Date.now() };
        setSubmitSuccessId(
          result.trackingCode || `IRV-${Date.now().toString(36).toUpperCase()}`,
        );
      }
    } catch {
      setSubmitServerError('ارتباط با سرور برقرار نشد. لطفاً تماس بگیرید.');
    } finally {
      isSubmittingRef.current = false;
      setSubmittingForm(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="consultation-modal-heading"
    >
      <div
        className="glass-surface w-full max-w-2xl rounded-[28px] border border-purple-400/30 shadow-2xl overflow-hidden flex flex-col max-h-[90dvh] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
          <div>
            <h2
              id="consultation-modal-heading"
              className="text-lg sm:text-xl font-extrabold text-white"
            >
              مشاوره و شروع پروژه با Iranvij
            </h2>
            <p className="text-xs text-white/60 mt-0.5">
              مشاوره اولیه و بررسی ایده پروژه رایگان است
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره مشاوره"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="space-y-6">
              {/* Instant Contact Channels */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <a
                  href={IRANVIJ_BRAND.phoneHref}
                  className="btn-dark-glass rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 text-center hover:border-purple-400/50"
                >
                  <Phone className="w-4 h-4 text-purple-400" />
                  <span className="text-xs text-white/70">تماس مستقیم</span>
                  <span className="font-latin text-xs font-bold text-white" dir="ltr">
                    {IRANVIJ_BRAND.phoneDisplay}
                  </span>
                </a>

                <a
                  href={IRANVIJ_BRAND.telegramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-dark-glass rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 text-center hover:border-purple-400/50"
                >
                  <Send className="w-4 h-4 text-purple-400" />
                  <span className="text-xs text-white/70">تلگرام</span>
                  <span className="font-latin text-xs font-bold text-white" dir="ltr">
                    {IRANVIJ_BRAND.telegramHandle}
                  </span>
                </a>

                <a
                  href={IRANVIJ_BRAND.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-dark-glass rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 text-center hover:border-emerald-400/50"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs text-white/70">واتساپ</span>
                  <span className="font-latin text-xs font-bold text-white" dir="ltr">
                    {IRANVIJ_BRAND.phoneDisplay}
                  </span>
                </a>

                <a
                  href={IRANVIJ_BRAND.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-dark-glass rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 text-center hover:border-purple-400/50"
                >
                  <Instagram className="w-4 h-4 text-purple-400" />
                  <span className="text-xs text-white/70">اینستاگرام</span>
                  <span className="font-latin text-xs font-bold text-white" dir="ltr">
                    {IRANVIJ_BRAND.instagramHandle}
                  </span>
                </a>
              </div>

              {/* Request Form */}
              {submitSuccessId ? (
                <div className="rounded-2xl bg-purple-950/40 border border-purple-400/35 p-6 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-purple-300 mx-auto" />
                  <h3 className="text-lg font-bold text-white">
                    درخواست شما با موفقیت ثبت شد
                  </h3>
                  <p className="text-sm text-white/75">
                    کد پیگیری:{' '}
                    <span className="font-latin font-bold text-purple-300">
                      {submitSuccessId}
                    </span>{' '}
                    — کارشناسان Iranvij در سریع‌ترین زمان با شما تماس می‌گیرند.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitSuccessId(null);
                      setName('');
                      setPhone('');
                      setNotes('');
                    }}
                    className="btn-dark-glass px-5 py-2 rounded-full text-xs text-white cursor-pointer"
                  >
                    ثبت درخواست جدید
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="consult-name"
                        className="block text-xs text-white/80 mb-1.5"
                      >
                        نام و نام خانوادگی
                      </label>
                      <input
                        id="consult-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="مثلاً سارا محمدی"
                        className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-purple-400 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none"
                      />
                      {formErrors.name && (
                        <p className="text-xs text-rose-400 mt-1">
                          {formErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="consult-phone"
                        className="block text-xs text-white/80 mb-1.5"
                      >
                        شماره تماس
                      </label>
                      <input
                        id="consult-phone"
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="09170000000"
                        className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-purple-400 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none text-left"
                      />
                      {formErrors.phone && (
                        <p className="text-xs text-rose-400 mt-1">
                          {formErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="consult-plan"
                      className="block text-xs text-white/80 mb-1.5"
                    >
                      پلن یا خدمت مورد نظر
                    </label>
                    <select
                      id="consult-plan"
                      value={plan}
                      onChange={(e) => setPlan(e.target.value)}
                      className="w-full rounded-xl bg-[#120c16] border border-white/15 focus:border-purple-400 px-3.5 py-2.5 text-sm text-white focus:outline-none"
                    >
                      {![
                        ...PRICING_PLANS.map((p) => p.title),
                        'شروع پروژه من',
                        'مشاوره و شروع پروژه',
                      ].includes(plan) && (
                        <option value={plan}>{plan}</option>
                      )}
                      {PRICING_PLANS.map((p) => (
                        <option key={p.id} value={p.title}>
                          {p.title}
                        </option>
                      ))}
                      <option value="شروع پروژه من">شروع پروژه من</option>
                      <option value="مشاوره و شروع پروژه">
                        مشاوره و شروع پروژه
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="consult-notes"
                      className="block text-xs text-white/80 mb-1.5"
                    >
                      توضیحات کوتاه درباره پروژه (اختیاری)
                    </label>
                    <textarea
                      id="consult-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="نوع کسب‌وکار، امکانات مورد نیاز یا لینک سایت نمونه..."
                      className="w-full rounded-xl bg-black/50 border border-white/15 focus:border-purple-400 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none resize-none"
                    />
                  </div>

                  {submitServerError && (
                    <p className="text-xs text-rose-400">{submitServerError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submittingForm}
                    className="btn-purple-glow w-full py-3 rounded-full text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {submittingForm && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    <span>ارسال درخواست و شروع پروژه</span>
                  </button>
                </form>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
