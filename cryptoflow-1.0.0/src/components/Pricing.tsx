import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pricingPlans } from '@/data/pricingData';
import { isAuthenticated } from '../api';

const Pricing = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const navigate = useNavigate();
  const authed = isAuthenticated();

  return (
    <section id="pricing" className="py-24 bg-[#070A13] border-t border-white/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14">
          <p className="text-xs font-mono uppercase tracking-widest text-cyan-300 mb-3">
            Plans
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 text-white">
            Simple, Transparent <span className="text-gradient">Pricing</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto mb-8">
            Choose a deployment tier tailored to personal screening or team-scale media verification.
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
              <div className="p-7 flex-1 flex flex-col">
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
                  onClick={() => navigate(authed ? '/upload' : '/register')}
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
      </div>
    </section>
  );
};

export default Pricing;
