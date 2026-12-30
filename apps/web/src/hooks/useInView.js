import { useEffect, useRef, useState } from 'react';

export function useInViewOnce(options = { threshold: 0.3, root: null, rootMargin: '0px' }) {
  const targetRef = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    if (!targetRef.current || isInView) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      });
    }, options);

    observer.observe(targetRef.current);
    return () => observer.disconnect();
  }, [options, isInView]);

  return [targetRef, isInView];
}

