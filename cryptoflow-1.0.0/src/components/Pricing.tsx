import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Check, CheckCircle2, CreditCard, Lock, QrCode, ShieldCheck, Smartphone, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pricingPlans } from '@/data/pricingData';
import { isAuthenticated } from '../api';

const Pricing = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<(typeof pricingPlans)[0] | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'invoice'>('card');
  const [payerEmail, setPayerEmail] = useState('');
  const [paymentDone, setPaymentDone] = useState(false);
  const navigate = useNavigate();
  const authed = isAuthenticated();

  const openCheckout = (plan: (typeof pricingPlans)[0]) => {
    if (plan.price.monthly === "$0") {
      navigate(authed ? '/upload' : '/register');
      return;
    }
    setPaymentDone(false);
    setSelectedPlan(plan);
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentDone(true);
  };

  return (
    <section id="pricing" className="py-12 sm:py-16 lg:py-20 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-blue-600 font-semibold mb-2.5">
            Plans &amp; Billing
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-3 text-slate-900">
            Transparent <span className="text-gradient">Pricing &amp; Payment</span> Options
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto mb-6">
            Start free or upgrade for client-scale deepfake detection, priority processing, and enterprise billing.
          </p>

          <div className="inline-flex p-1 bg-slate-100 border border-slate-200 rounded-full">
            <button
              className={`px-5 py-1.5 rounded-full text-sm font-medium transition-all ${
                billingCycle === 'monthly' ? 'bg-blue-600 text-white font-semibold shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
              onClick={() => setBillingCycle('monthly')}
            >
              Monthly
            </button>
            <button
              className={`px-5 py-1.5 rounded-full text-sm font-medium transition-all ${
                billingCycle === 'annual' ? 'bg-blue-600 text-white font-semibold shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
              onClick={() => setBillingCycle('annual')}
            >
              Annual <span className="text-xs opacity-85">(-20%)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pricingPlans.map((plan, index) => (
            <div
              key={index}
              className={`glass-panel rounded-2xl overflow-hidden flex flex-col animate-on-scroll ${
                plan.highlighted ? 'border-blue-600 ring-1 ring-blue-600/20 shadow-blue-600/10' : ''
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {plan.highlighted && (
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-center py-1.5 text-xs font-mono font-bold uppercase tracking-wider">
                  Most Popular
                </div>
              )}
              <div className="p-5 sm:p-7 flex-1 flex flex-col">
                <h3 className="font-display text-xl font-semibold mb-2 text-slate-900">{plan.name}</h3>
                <div className="mb-3">
                  <span className="font-display text-4xl font-bold text-slate-900">
                    {billingCycle === 'monthly' ? plan.price.monthly : plan.price.annual}
                  </span>
                  <span className="text-slate-500 text-sm ml-1">
                    {plan.price.monthly !== "$0" && plan.price.monthly !== "Custom" ? "/month" : ""}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mb-6">{plan.description}</p>

                <Button
                  onClick={() => openCheckout(plan)}
                  className={`w-full mb-6 rounded-xl h-11 font-semibold ${
                    plan.highlighted
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md shadow-blue-600/20'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-200'
                  }`}
                >
                  {plan.buttonText}
                </Button>

                <div className="mt-auto">
                  <p className="text-xs font-mono uppercase tracking-wider text-slate-500 mb-3">Included</p>
                  <ul className="space-y-2.5">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start text-sm text-slate-700">
                        <Check className="h-4 w-4 text-blue-600 mr-2.5 mt-0.5 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Payment Methods & Client Trust Strip */}
        <div className="mt-8 bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
              <CreditCard className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Cards &amp; International</p>
              <p className="text-xs text-slate-500">Visa, Mastercard, RuPay, Stripe</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
              <Smartphone className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">UPI &amp; Instant Pay</p>
              <p className="text-xs text-slate-500">GPay, PhonePe, Paytm, NetBanking</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <Lock className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Encrypted Checkout</p>
              <p className="text-xs text-slate-500">256-bit TLS &amp; GST Invoices</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-violet-50 border border-violet-200 flex items-center justify-center shrink-0">
              <Building2 className="h-5 w-5 text-violet-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Enterprise PO / SLA</p>
              <p className="text-xs text-slate-500">Custom API quotas &amp; invoicing</p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Payment / Checkout Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 relative border border-slate-200 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedPlan(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1"
              aria-label="Close payment modal"
            >
              <X size={20} />
            </button>

            {paymentDone ? (
              <div className="text-center py-6 space-y-4">
                <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                </div>
                <h3 className="font-display text-2xl font-bold text-slate-900">
                  {selectedPlan.name} Plan Request Recorded
                </h3>
                <p className="text-sm text-slate-600">
                  Demo checkout preview completed for{' '}
                  <span className="font-mono text-blue-600">{payerEmail || 'client workspace'}</span>. You can start testing scans right away.
                </p>
                <div className="pt-2 flex gap-3 justify-center">
                  <Button
                    onClick={() => {
                      setSelectedPlan(null);
                      navigate(authed ? '/upload' : '/register');
                    }}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl px-6"
                  >
                    Open Forensic Lab
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmPayment} className="space-y-5">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-blue-600 font-semibold">
                    Secure Checkout Preview
                  </span>
                  <h3 className="font-display text-2xl font-bold text-slate-900 mt-1">
                    {selectedPlan.name} Plan —{' '}
                    {billingCycle === 'monthly' ? selectedPlan.price.monthly : selectedPlan.price.annual}
                    {selectedPlan.price.monthly !== 'Custom' ? '/mo' : ''}
                  </h3>
                </div>

                {/* Payment Method Selector */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'card', label: 'Card', icon: CreditCard },
                    { id: 'upi', label: 'UPI / QR', icon: QrCode },
                    { id: 'invoice', label: 'Invoice', icon: Building2 },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id as 'card' | 'upi' | 'invoice')}
                      className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium border transition-all ${
                        paymentMethod === id
                          ? 'bg-blue-50 border-blue-300 text-blue-700 font-semibold'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Icon size={14} />
                      {label}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono uppercase text-slate-500 mb-1.5">
                      Client Billing Email
                    </label>
                    <input
                      type="email"
                      required
                      value={payerEmail}
                      onChange={(e) => setPayerEmail(e.target.value)}
                      placeholder="billing@company.com"
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm outline-none focus:border-blue-600"
                    />
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <label className="block text-xs font-mono uppercase text-slate-500 mb-1.5">
                          Card Number (Demo Preview)
                        </label>
                        <input
                          type="text"
                          placeholder="4242 •••• •••• 4242"
                          className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm outline-none focus:border-blue-600"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="MM / YY"
                        className="h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm outline-none focus:border-blue-600"
                      />
                      <input
                        type="text"
                        placeholder="CVV"
                        className="h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm outline-none focus:border-blue-600"
                      />
                    </div>
                  )}

                  {paymentMethod === 'upi' && (
                    <div>
                      <label className="block text-xs font-mono uppercase text-slate-500 mb-1.5">
                        UPI ID
                      </label>
                      <input
                        type="text"
                        placeholder="yourname@okaxis"
                        className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm outline-none focus:border-blue-600"
                      />
                    </div>
                  )}

                  {paymentMethod === 'invoice' && (
                    <div>
                      <label className="block text-xs font-mono uppercase text-slate-500 mb-1.5">
                        Company / Organization Name
                      </label>
                      <input
                        type="text"
                        placeholder="Acme Media Pvt. Ltd."
                        className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm outline-none focus:border-blue-600"
                      />
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-800 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-amber-600" />
                  <span>UI Checkout Preview — no real card or UPI charge is made here.</span>
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold"
                >
                  {selectedPlan.price.monthly === 'Custom' ? 'Request Enterprise Quote' : 'Confirm Plan Preview'}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default Pricing;
