import { useState, useEffect, useRef } from 'react';
import { Star } from 'lucide-react';
import { testimonials } from '../data/testimonials';

const Testimonials = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isAutoPlaying) {
      autoPlayRef.current = setInterval(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % testimonials.length);
      }, 5000);
    }
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, [isAutoPlaying]);

  return (
    <section id="testimonials" className="py-12 sm:py-16 lg:py-24 bg-[#0A0F1D] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-cyan-300 mb-3">
            Trusted By Teams
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-3 text-white">
            What Verification Teams <span className="text-gradient">Say</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
            Designed for journalists, trust-and-safety analysts, and media reviewers.
          </p>
        </div>

        {/* Desktop 2x2 Grid */}
        <div className="hidden md:grid md:grid-cols-2 gap-6">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="glass-panel rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-base text-slate-200 mb-6 leading-relaxed">"{testimonial.quote}"</p>
              </div>
              <div className="flex items-center gap-3.5 pt-4 border-t border-white/10">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.author}
                  className="w-11 h-11 rounded-full object-cover border border-cyan-400/50 shrink-0"
                />
                <div>
                  <p className="font-medium text-white text-sm">{testimonial.author}</p>
                  <p className="text-xs text-slate-400">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile Full-Width Carousel (No extra inset margin) */}
        <div
          className="md:hidden relative w-full"
          onMouseEnter={() => setIsAutoPlaying(false)}
          onMouseLeave={() => setIsAutoPlaying(true)}
        >
          <div className="overflow-hidden rounded-2xl">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {testimonials.map((testimonial, index) => (
                <div key={index} className="min-w-full">
                  <div className="glass-panel rounded-2xl p-5 sm:p-6">
                    <div className="flex gap-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-base text-slate-200 mb-6 leading-relaxed">"{testimonial.quote}"</p>
                    <div className="flex items-center gap-3.5">
                      <img
                        src={testimonial.avatar}
                        alt={testimonial.author}
                        className="w-10 h-10 rounded-full object-cover border border-cyan-400/50 shrink-0"
                      />
                      <div>
                        <p className="font-medium text-white text-sm">{testimonial.author}</p>
                        <p className="text-xs text-slate-400">{testimonial.role}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center mt-5 gap-2">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentIndex === index ? 'w-8 bg-cyan-400' : 'w-2 bg-slate-600'
                }`}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
