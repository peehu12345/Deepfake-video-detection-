import { useEffect } from 'react';

const useScrollAnimation = () => {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('.animate-on-scroll'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
          }
        });
      },
      { threshold: 0.02, rootMargin: '0px 0px -20px 0px' }
    );

    elements.forEach((el) => observer.observe(el));

    // Ensure elements already near or above fold never stay hidden
    const fallbackTimer = window.setTimeout(() => {
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.15) {
          el.classList.add('show');
        }
      });
    }, 300);

    return () => {
      window.clearTimeout(fallbackTimer);
      elements.forEach((el) => observer.unobserve(el));
    };
  }, []);
};

export default useScrollAnimation;
