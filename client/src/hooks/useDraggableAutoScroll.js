import { useEffect, useRef, useState } from 'react';

/**
 * Provides seamless infinite auto-scroll with cursor drag, hover/touch/focus pause,
 * and Left/Right arrow controls for duplicated horizontal marquee tracks.
 */
export function useDraggableAutoScroll({
  itemCount = 0,
  prefersReduced = false,
  speedPxPerSec = 42,
  direction = 'right',
  stepPx = 260,
} = {}) {
  const trackRef = useRef(null);
  const exactScrollRef = useRef(0);
  const dragRef = useRef({
    isDown: false,
    startX: 0,
    startScrollLeft: 0,
    didDrag: false,
  });
  const suppressClickRef = useRef(false);
  const arrowPauseTimerRef = useRef(null);

  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isArrowPaused, setIsArrowPaused] = useState(false);

  useEffect(() => {
    return () => {
      if (arrowPauseTimerRef.current) {
        clearTimeout(arrowPauseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (prefersReduced || itemCount === 0) return;
    const el = trackRef.current;
    if (!el) return;

    const halfWidth = el.scrollWidth / 2;
    if (direction === 'right' && halfWidth > 0 && el.scrollLeft === 0) {
      el.scrollLeft = halfWidth;
      exactScrollRef.current = halfWidth;
    } else {
      exactScrollRef.current = el.scrollLeft;
    }
  }, [prefersReduced, itemCount, direction]);

  useEffect(() => {
    if (prefersReduced || itemCount === 0 || isPaused || isDragging || isArrowPaused) {
      return;
    }

    const el = trackRef.current;
    if (!el) return;

    exactScrollRef.current = el.scrollLeft;
    let rafId = 0;
    let lastTime = performance.now();
    const sign = direction === 'right' ? -1 : 1;

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const halfWidth = el.scrollWidth / 2;
      if (halfWidth > 0) {
        let next = exactScrollRef.current + sign * speedPxPerSec * dt;
        if (next <= 0) {
          next += halfWidth;
        } else if (next >= halfWidth) {
          next -= halfWidth;
        }
        exactScrollRef.current = next;
        el.scrollLeft = next;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced, itemCount, isPaused, isDragging, isArrowPaused, speedPxPerSec, direction]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e) => {
      const el = trackRef.current;
      if (!el || !dragRef.current.isDown) return;

      const dx = e.clientX - dragRef.current.startX;
      if (Math.abs(dx) > 5) {
        dragRef.current.didDrag = true;
      }

      let next = dragRef.current.startScrollLeft - dx;
      const halfWidth = el.scrollWidth / 2;
      if (halfWidth > 0) {
        while (next < 0) next += halfWidth;
        while (next >= halfWidth) next -= halfWidth;
      }

      el.scrollLeft = next;
      exactScrollRef.current = next;
    };

    const handleMouseUp = () => {
      if (!dragRef.current.isDown) return;
      dragRef.current.isDown = false;
      if (dragRef.current.didDrag) {
        suppressClickRef.current = true;
        setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const scrollByDirection = (scrollDirection) => {
    const el = trackRef.current;
    if (!el) return;

    const halfWidth = el.scrollWidth / 2;
    if (halfWidth > 0) {
      if (scrollDirection < 0 && el.scrollLeft < stepPx + 20) {
        el.scrollLeft += halfWidth;
      } else if (scrollDirection > 0 && el.scrollLeft > halfWidth - (stepPx + 20)) {
        el.scrollLeft -= halfWidth;
      }
    }
    exactScrollRef.current = el.scrollLeft;

    setIsArrowPaused(true);
    if (arrowPauseTimerRef.current) {
      clearTimeout(arrowPauseTimerRef.current);
    }
    arrowPauseTimerRef.current = setTimeout(() => {
      setIsArrowPaused(false);
      if (trackRef.current) {
        exactScrollRef.current = trackRef.current.scrollLeft;
      }
    }, 650);

    el.scrollBy({
      left: scrollDirection * stepPx,
      behavior: 'smooth',
    });
  };

  const containerProps = {
    onMouseEnter: () => setIsPaused(true),
    onMouseLeave: () => setIsPaused(false),
    onTouchStart: () => setIsPaused(true),
    onTouchEnd: () => setIsPaused(false),
    onTouchCancel: () => setIsPaused(false),
    onFocus: () => setIsPaused(true),
    onBlur: () => setIsPaused(false),
  };

  const trackProps = {
    ref: trackRef,
    onMouseDown: (e) => {
      if (e.button !== 0) return;
      const el = trackRef.current;
      if (!el) return;

      dragRef.current = {
        isDown: true,
        startX: e.clientX,
        startScrollLeft: el.scrollLeft,
        didDrag: false,
      };
      suppressClickRef.current = false;
      setIsDragging(true);
    },
    onScroll: () => {
      if (isDragging || isArrowPaused || !isPaused) return;
      const el = trackRef.current;
      if (!el) return;
      const halfWidth = el.scrollWidth / 2;
      if (halfWidth > 0) {
        if (el.scrollLeft <= 2) {
          el.scrollLeft += halfWidth;
        } else if (el.scrollLeft >= halfWidth) {
          el.scrollLeft -= halfWidth;
        }
      }
      exactScrollRef.current = el.scrollLeft;
    },
    onClickCapture: (e) => {
      if (suppressClickRef.current) {
        e.preventDefault();
        e.stopPropagation();
        suppressClickRef.current = false;
      }
    },
  };

  return {
    isDragging,
    scrollByDirection,
    containerProps,
    trackProps,
  };
}
