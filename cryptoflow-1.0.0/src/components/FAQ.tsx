import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion";
import { faqItems } from '../data/faqData';

const FAQ = () => {
  return (
    <section id="faq" className="py-24 bg-[#070A13] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-14">
          <p className="text-xs font-mono uppercase tracking-widest text-cyan-300 mb-3">
            FAQ
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4 text-white">
            Frequently Asked <span className="text-gradient">Questions</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Common questions about supported media formats, accuracy, and scan reports.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-3">
            {faqItems.map((item, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="glass-panel rounded-2xl overflow-hidden animate-on-scroll border border-white/10"
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <AccordionTrigger className="px-6 py-4 text-left text-white hover:text-cyan-300 hover:no-underline text-sm sm:text-base font-medium">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-4 text-sm text-slate-400 leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
