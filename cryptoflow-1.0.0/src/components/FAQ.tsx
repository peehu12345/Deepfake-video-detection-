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
            <p className="text-xs font-mono uppercase tracking-widest text-blue-600 font-semibold mb-2.5">
              FAQ
            </p>
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-4 text-slate-900">
              Frequently Asked <span className="text-gradient">Questions</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mb-6">
              Common questions about supported media formats, Human vs AI scoring accuracy, and PDF audit reports.
            </p>
            <div className="hidden lg:block bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2.5 text-blue-600 text-xs font-mono uppercase tracking-wider font-semibold">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                Live Client Demo Ready
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Test Video and Image scans with our live Vision Transformer engine right inside the workspace.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
              >
                Open Forensic Workspace →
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
