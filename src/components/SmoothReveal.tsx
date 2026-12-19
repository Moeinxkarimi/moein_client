import { ReactNode, useEffect, useRef, useState } from 'react';

interface SmoothRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: 'sm' | 'md' | 'lg';
}

export function SmoothReveal({
  children,
  className = '',
  delay = 0,
  distance = 'md',
}: SmoothRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const offsetClass =
    distance === 'sm'
      ? 'translate-y-4'
      : distance === 'lg'
        ? 'translate-y-8'
        : 'translate-y-6';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`nex-reveal ${visible ? 'nex-reveal-visible' : offsetClass} ${className}`}
    >
      {children}
    </div>
  );
}
