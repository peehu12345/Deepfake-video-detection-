import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { faqItems } from '../data/faqData';

const FAQ = () => {
  return (
    <section id="faq" className="py-12 sm:py-16 lg:py-20 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 text-center lg:text-left">
            <span className="inline-block text-[11px] font-mono uppercase tracking-wider font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-md mb-3">
              DOCUMENTATION &amp; FAQ
            </span>
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-[-0.025em] mb-4 text-slate-900">
              Frequently Asked <span className="text-gradient">QUESTIONS</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mb-6">
              Technical answers about Vision Transformer models, supported formats, privacy, and audit exports.
            </p>
            <div className="hidden lg:block bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-blue-700 text-xs font-mono uppercase tracking-wider font-semibold">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                LIVE ONNX INFERENCE READY
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Sign in to run Video and Image forensic scans directly inside the interactive studio.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center text-xs font-mono uppercase tracking-wider font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                OPEN FORENSIC WORKSPACE →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Accordion type="single" collapsible className="space-y-3">
              {faqItems.map((item, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="bg-slate-50/70 rounded-2xl overflow-hidden animate-on-scroll border border-slate-200"
                  style={{ animationDelay: `${index * 0.08}s` }}
                >
                  <AccordionTrigger className="px-5 sm:px-6 py-4 text-left text-slate-900 hover:text-blue-700 hover:no-underline text-sm sm:text-base font-medium">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="px-5 sm:px-6 pb-4 text-sm text-slate-600 leading-relaxed">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
