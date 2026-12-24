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
    <section id="pricing" className="py-12 sm:py-16 lg:py-24 bg-[#070A13] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-cyan-300 mb-3">
            Plans &amp; Billing
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-3 text-white">
            Transparent <span className="text-gradient">Pricing &amp; Payment</span> Options
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto mb-6">
            Start free or upgrade for client-scale deepfake detection, priority processing, and enterprise billing.
          </p>

          <div className="inline-flex p-1 bg-white/[0.04] border border-white/10 rounded-full">
            <button
              className={`px-5 py-1.5 rounded-full text-sm font-medium transition-all ${
                billingCycle === 'monthly' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
              onClick={() => setBillingCycle('monthly')}
            >
              Monthly
            </button>
            <button
              className={`px-5 py-1.5 rounded-full text-sm font-medium transition-all ${
                billingCycle === 'annual' ? 'bg-cyan-500 text-slate-950 font-semibold' : 'text-slate-400 hover:text-white'
              }`}
              onClick={() => setBillingCycle('annual')}
            >
              Annual <span className="text-xs opacity-80">(-20%)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {pricingPlans.map((plan, index) => (
            <div
              key={index}
              className={`glass-panel rounded-2xl overflow-hidden flex flex-col animate-on-scroll ${
                plan.highlighted ? 'border-cyan-400/50 shadow-cyan-500/10' : ''
              }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {plan.highlighted && (
                <div className="bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 text-center py-1.5 text-xs font-mono font-bold uppercase tracking-wider">
                  Most Popular
                </div>
              )}
              <div className="p-5 sm:p-7 flex-1 flex flex-col">
                <h3 className="font-display text-xl font-semibold mb-2 text-white">{plan.name}</h3>
                <div className="mb-3">
                  <span className="font-display text-4xl font-bold text-white">
                    {billingCycle === 'monthly' ? plan.price.monthly : plan.price.annual}
                  </span>
                  <span className="text-slate-400 text-sm ml-1">
                    {plan.price.monthly !== "$0" && plan.price.monthly !== "Custom" ? "/month" : ""}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mb-6">{plan.description}</p>

                <Button
                  onClick={() => openCheckout(plan)}
                  className={`w-full mb-6 rounded-xl h-11 font-semibold ${
                    plan.highlighted
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950'
                      : 'bg-white/10 hover:bg-white/15 text-white border border-white/10'
                  }`}
                >
                  {plan.buttonText}
                </Button>

                <div className="mt-auto">
                  <p className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">Included</p>
                  <ul className="space-y-2.5">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start text-sm text-slate-300">
                        <Check className="h-4 w-4 text-cyan-300 mr-2.5 mt-0.5 shrink-0" />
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
        <div className="mt-8 glass-panel rounded-2xl p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center shrink-0">
              <CreditCard className="h-5 w-5 text-cyan-300" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Cards & International</p>
              <p className="text-xs text-slate-400">Visa, Mastercard, RuPay, Stripe</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center shrink-0">
              <Smartphone className="h-5 w-5 text-indigo-300" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">UPI & Instant Pay</p>
              <p className="text-xs text-slate-400">GPay, PhonePe, Paytm, NetBanking</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
              <Lock className="h-5 w-5 text-emerald-300" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Encrypted Checkout</p>
              <p className="text-xs text-slate-400">256-bit TLS & GST Invoices</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center shrink-0">
              <Building2 className="h-5 w-5 text-violet-300" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Enterprise PO / SLA</p>
              <p className="text-xs text-slate-400">Custom API quotas & invoicing</p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Payment / Checkout Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 relative border border-white/15">
            <button
              type="button"
              onClick={() => setSelectedPlan(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1"
              aria-label="Close payment modal"
            >
              <X size={20} />
            </button>

            {paymentDone ? (
              <div className="text-center py-6 space-y-4">
                <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-emerald-300" />
                </div>
                <h3 className="font-display text-2xl font-bold text-white">
                  {selectedPlan.name} Plan Request Recorded
                </h3>
                <p className="text-sm text-slate-300">
                  Demo checkout preview completed for{' '}
                  <span className="font-mono text-cyan-300">{payerEmail || 'client workspace'}</span>. You can start testing scans right away.
                </p>
                <div className="pt-2 flex gap-3 justify-center">
                  <Button
                    onClick={() => {
                      setSelectedPlan(null);
                      navigate(authed ? '/upload' : '/register');
                    }}
                    className="bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 font-semibold rounded-xl px-6"
                  >
                    Open Forensic Lab
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmPayment} className="space-y-5">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-cyan-300">
                    Secure Checkout Preview
                  </span>
                  <h3 className="font-display text-2xl font-bold text-white mt-1">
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
                          ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                          : 'bg-white/[0.03] border-white/10 text-slate-300 hover:bg-white/[0.06]'
                      }`}
                    >
                      <Icon size={14} />
                      {label}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
                      Client Billing Email
                    </label>
                    <input
                      type="email"
                      required
                      value={payerEmail}
                      onChange={(e) => setPayerEmail(e.target.value)}
                      placeholder="billing@company.com"
                      className="w-full h-11 px-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm outline-none focus:border-cyan-400"
                    />
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="col-span-2">
                        <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
                          Card Number (Demo Preview)
                        </label>
                        <input
                          type="text"
                          placeholder="4242 •••• •••• 4242"
                          className="w-full h-11 px-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm outline-none focus:border-cyan-400"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="MM / YY"
                        className="h-11 px-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm outline-none focus:border-cyan-400"
                      />
                      <input
                        type="text"
                        placeholder="CVV"
                        className="h-11 px-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm outline-none focus:border-cyan-400"
                      />
                    </div>
                  )}

                  {paymentMethod === 'upi' && (
                    <div>
                      <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
                        UPI ID
                      </label>
                      <input
                        type="text"
                        placeholder="yourname@okaxis"
                        className="w-full h-11 px-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm outline-none focus:border-cyan-400"
                      />
                    </div>
                  )}

                  {paymentMethod === 'invoice' && (
                    <div>
                      <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
                        Company / Organization Name
                      </label>
                      <input
                        type="text"
                        placeholder="Acme Media Pvt. Ltd."
                        className="w-full h-11 px-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white text-sm outline-none focus:border-cyan-400"
                      />
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 px-3.5 py-2.5 text-xs text-amber-200 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-amber-300" />
                  <span>UI Checkout Preview — no real card or UPI charge is made here.</span>
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-semibold"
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
