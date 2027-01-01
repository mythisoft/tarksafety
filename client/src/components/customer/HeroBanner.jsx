import { useEffect, useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Play, Pause } from 'lucide-react';

const DEFAULT_SLIDES = [
  {
    _id: 'default-1',
    title: 'Protection Built for Demanding Work',
    subtitle: 'Respiratory, head, eye and face protection for industrial environments.',
    buttonText: 'Explore Products',
    buttonLink: '/products',
    image: '/images/catalog/catalog-cover.png',
    order: 1,
  },
  {
    _id: 'default-2',
    title: 'Respiratory Protection Solutions',
    subtitle: 'Browse reusable, powered-air and supplied-air respiratory systems.',
    buttonText: 'View Respiratory Protection',
    buttonLink: '/categories/respiratory-protection',
    image: '/images/catalog/respirators-page.png',
    order: 2,
  },
  {
    _id: 'default-3',
    title: 'Industrial Safety Solutions',
    subtitle: 'Protection solutions for construction, manufacturing, welding and mining.',
    buttonText: 'Explore Industries',
    buttonLink: '/industries',
    image: '/images/catalog/product-range.png',
    order: 3,
  },
];

const STEP_DURATION = 6000; // 6 seconds per step

export default function HeroBanner({ banners = [] }) {
  const activeBanners = (banners && banners.length > 0)
    ? banners.filter((b) => b.active !== false)
    : [];

  const slides = activeBanners.length > 0 ? activeBanners : DEFAULT_SLIDES;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState('next');
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  const resolveImageUrl = useCallback((img) => {
    if (!img) return null;
    if (img.startsWith('http://') || img.startsWith('https://')) return img;
    if (img.startsWith('/uploads/')) {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const serverBase = apiBase.replace(/\/api\/?$/, '');
      return `${serverBase}${img}`;
    }
    return img;
  }, []);

  // Preload all banner images in memory so transitions between all slides are instant
  useEffect(() => {
    slides.forEach((slide) => {
      const url = resolveImageUrl(slide.image);
      if (url) {
        const img = new Image();
        img.src = url;
      }
    });
  }, [slides, resolveImageUrl]);

  const nextStep = useCallback(() => {
    setDirection('next');
    setCurrentIndex((prev) => (prev + 1) % slides.length);
    setProgress(0);
  }, [slides.length]);

  const prevStep = useCallback(() => {
    setDirection('prev');
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
    setProgress(0);
  }, [slides.length]);

  const goToStep = useCallback((index) => {
    if (index === currentIndex) return;
    setDirection(index > currentIndex ? 'next' : 'prev');
    setCurrentIndex(index);
    setProgress(0);
  }, [currentIndex]);

  const progressRef = useRef(0);
  progressRef.current = progress;

  // Robust, perfectly timed step progress and automatic transition
  useEffect(() => {
    if (slides.length <= 1) return;

    let startTime = Date.now();
    const intervalMs = 30; // ~33fps smooth progress updates

    const timer = setInterval(() => {
      if (isPaused) {
        // Hold the current elapsed time while paused
        startTime = Date.now() - (progressRef.current / 100) * STEP_DURATION;
        return;
      }

      const elapsed = Date.now() - startTime;
      const currentProgress = Math.min((elapsed / STEP_DURATION) * 100, 100);
      setProgress(currentProgress);

      if (elapsed >= STEP_DURATION) {
        setDirection('next');
        setCurrentIndex((prev) => (prev + 1) % slides.length);
        setProgress(0);
        startTime = Date.now();
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [currentIndex, isPaused, slides.length]);


  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') nextStep();
      else if (e.key === 'ArrowLeft') prevStep();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextStep, prevStep]);

  // Touch swipe support
  const minSwipeDistance = 50;
  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };
  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    if (isLeftSwipe) nextStep();
    if (isRightSwipe) prevStep();
  };


  return (
    <section
      className="hero-stepper-container"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      aria-roledescription="carousel"
      aria-label="Safety Banners"
    >
      {/* Top Countdown Progress Bar */}
      {slides.length > 1 && (
        <div className="hero-progress-track">
          <div
            className="hero-progress-bar"
            style={{ width: `${progress}%` }}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Slide Layers */}
      <div className="hero-slides-wrapper">
        {slides.map((slide, slideIdx) => {
          const isActive = slideIdx === currentIndex;
          const imageUrl = resolveImageUrl(slide.image);
          const formattedStep = String(slideIdx + 1).padStart(2, '0');
          const totalSteps = String(slides.length).padStart(2, '0');

          return (
            <div
              key={slide._id || `slide-${slideIdx}`}
              className={`hero-slide-layer ${isActive ? 'active' : ''} direction-${direction}`}
              aria-hidden={!isActive}
            >
              {/* Background media with a consistent text-readable overlay */}
              {slide.video ? (
                <div className={`hero-slide-bg ${isActive ? 'zoom' : ''}`}>
                  <video
                    className="hero-slide-video"
                    src={resolveImageUrl(slide.video)}
                    autoPlay={isActive}
                    muted
                    loop
                    playsInline
                  />
                  <div className="hero-slide-overlay" aria-hidden="true" />
                </div>
              ) : (
                <div
                  className={`hero-slide-bg ${isActive ? 'zoom' : ''}`}
                  style={
                    imageUrl
                      ? undefined
                      : { background: 'linear-gradient(135deg, #08251d 0%, #0c4333 100%)' }
                  }
                >
                  {imageUrl && (
                    <img
                      className="hero-slide-img"
                      src={imageUrl}
                      alt={slide.title || 'TARK Safety banner'}
                    />
                  )}
                  <div className="hero-slide-overlay" aria-hidden="true" />
                </div>
              )}

              {/* Animated Content */}
              {isActive && (
                <div className="container hero-content-wrapper">
                  <div className="hero-content">
                    <div className="hero-step-eyebrow">
                      <span className="hero-step-pill">
                        {formattedStep} / {totalSteps}
                      </span>
                      <span className="eyebrow-text">TRUSTED INDUSTRIAL PROTECTION</span>
                    </div>

                    <h1 className="hero-step-title">{slide.title}</h1>

                    <p className="hero-step-subtitle">
                      {slide.subtitle ||
                        'Practical personal protective equipment for demanding workplaces.'}
                    </p>

                    <div className="hero-step-cta">
                      <Link
                        className="btn btn-primary hero-btn"
                        to={slide.buttonLink || '/products'}
                      >
                        <span>{slide.buttonText || 'Explore products'}</span>
                        <ArrowRight size={18} />
                      </Link>
                      <Link className="btn hero-btn-ghost" to="/contact">
                        Talk to a specialist
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Stepper Navigation Footer Controls */}
      {slides.length > 1 && (
        <div className="container hero-stepper-footer">
          {/* Step Pill Indicators */}
          <div className="hero-step-nav-pills" role="tablist">
            {slides.map((s, idx) => {
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={s._id || idx}
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Go to Step ${idx + 1}: ${s.title}`}
                  className={`hero-step-pill-btn ${isCurrent ? 'active' : ''}`}
                  onClick={() => goToStep(idx)}
                >
                  <span className="step-num">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="step-label">
                    {s.title.length > 25 ? `${s.title.substring(0, 25)}...` : s.title}
                  </span>
                  {isCurrent && (
                    <span
                      className="step-pill-fill"
                      style={{ width: `${progress}%` }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Stepper Action Controls (Prev, Pause/Play, Next) */}
          <div className="hero-stepper-actions">
            <button
              className="hero-arrow-btn"
              onClick={prevStep}
              aria-label="Previous banner step"
              title="Previous banner"
            >
              <ArrowLeft size={18} />
            </button>

            <button
              className="hero-pause-btn"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? 'Play banner slideshow' : 'Pause banner slideshow'}
              title={isPaused ? 'Resume autoplay' : 'Pause autoplay'}
            >
              {isPaused ? <Play size={15} /> : <Pause size={15} />}
            </button>

            <button
              className="hero-arrow-btn"
              onClick={nextStep}
              aria-label="Next banner step"
              title="Next banner"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
