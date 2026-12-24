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
    <section id="faq" className="py-12 sm:py-16 lg:py-24 bg-[#070A13] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 text-center lg:text-left">
            <p className="text-xs font-mono uppercase tracking-widest text-cyan-300 mb-3">
              FAQ
            </p>
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-4 text-white">
              Frequently Asked <span className="text-gradient">Questions</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mb-6">
              Common questions about supported media formats, Human vs AI scoring accuracy, and PDF audit reports.
            </p>
            <div className="hidden lg:block glass-panel rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2.5 text-cyan-300 text-xs font-mono uppercase tracking-wider">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                Live Client Demo Ready
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                Test Video and Image scans with our live Vision Transformer engine right inside the workspace.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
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
                  className="glass-panel rounded-2xl overflow-hidden animate-on-scroll border border-white/10"
                  style={{ animationDelay: `${index * 0.08}s` }}
                >
                  <AccordionTrigger className="px-5 sm:px-6 py-4 text-left text-white hover:text-cyan-300 hover:no-underline text-sm sm:text-base font-medium">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="px-5 sm:px-6 pb-4 text-sm text-slate-400 leading-relaxed">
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
