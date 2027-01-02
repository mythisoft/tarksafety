import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { DEFAULT_HOME_CONTENT } from '../config/siteConfig';
import ProductDetailModal from './ProductDetailModal';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

function FeaturedProductCard({ product, idx, isFinePointer, prefersReduced, onSelect }) {
  const cardRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 190, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 190, damping: 24, mass: 0.6 });
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);

  const enable3D = isFinePointer && !prefersReduced;

  const handleMouseMove = (e) => {
    if (!enable3D || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      initial={
        prefersReduced
          ? { opacity: 0 }
          : { opacity: 0, y: 64, scaleY: 0.45, rotateX: 14 }
      }
      whileInView={{ opacity: 1, y: 0, scaleY: 1, rotateX: 0 }}
      viewport={{ once: false, amount: 0.15 }}
      transition={{
        duration: 0.65,
        delay: prefersReduced ? 0 : idx * 0.11,
        ease: EASE_SMOOTH,
      }}
      style={{
        perspective: '1000px',
        transformStyle: 'preserve-3d',
        transformOrigin: 'bottom center',
      }}
      className="h-full"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        animate={
          prefersReduced
            ? undefined
            : {
                y: [0, -5, 0],
              }
        }
        transition={
          prefersReduced
            ? undefined
            : {
                y: {
                  duration: 3.2,
                  delay: idx * 0.35,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              }
        }
        whileHover={prefersReduced ? undefined : { y: -10, scale: 1.02 }}
        style={
          enable3D
            ? { rotateX, rotateY, transformStyle: 'preserve-3d' }
            : undefined
        }
        className="group relative h-full bg-white rounded-2xl border border-slate-200/90 hover:border-[#063D20]/45 shadow-2xs hover:shadow-[0_22px_42px_-14px_rgba(6,61,32,0.24)] transition-[border-color,box-shadow] duration-200 overflow-hidden flex flex-col justify-between text-center"
      >
        {/* Top Graph Progress Accent Bar */}
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{
            duration: 0.55,
            delay: prefersReduced ? 0 : 0.25 + idx * 0.1,
            ease: EASE_SMOOTH,
          }}
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#063D20] via-[#179642] to-[#FFD500] origin-left z-20"
          aria-hidden="true"
        />
        <div
          onClick={() => onSelect(product)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(product);
            }
          }}
          className="relative block flex-1 min-h-[155px] sm:min-h-[225px] w-full bg-slate-50 overflow-hidden cursor-pointer"
        >
          {product.image && (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
            />
          )}
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/90 text-[#063D20] text-[10px] font-bold tracking-wide uppercase shadow-2xs">
            {product.categoryName || product.categorySlug}
          </span>
        </div>

        <div className="px-3 pt-2.5 pb-3 space-y-2 bg-white border-t border-slate-100">
          <h3
            onClick={() => onSelect(product)}
            className="text-xs sm:text-[13px] font-extrabold text-[#063D20] leading-snug truncate cursor-pointer"
          >
            {product.name}
          </h3>
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="inline-flex items-center justify-center gap-1.5 w-full bg-[#063D20] hover:bg-[#0B5D32] text-white text-xs font-bold py-1.5 px-3 rounded-full shadow-2xs transition-colors"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#FFD500]" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function FeaturedProductsSection({
  featuredProducts = [],
  settings = {},
  embedded = false,
}) {
  const prefersReduced = useReducedMotion();
  const [isFinePointer, setIsFinePointer] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const hc = { ...DEFAULT_HOME_CONTENT, ...(settings?.homeContent || {}) };

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
      setIsFinePointer(mq.matches);
      const onChange = (e) => setIsFinePointer(e.matches);
      mq.addEventListener?.('change', onChange);
      return () => mq.removeEventListener?.('change', onChange);
    }
  }, []);

  if (!Array.isArray(featuredProducts) || featuredProducts.length === 0) return null;

  const items = embedded ? featuredProducts.slice(0, 4) : featuredProducts.slice(0, 5);
  const gridColsClass = embedded
    ? items.length >= 4
      ? 'grid-cols-2 sm:grid-cols-4'
      : 'grid-cols-1 sm:grid-cols-3'
    : items.length >= 5
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
      : items.length === 4
        ? 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-4'
        : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3';

  const content = (
    <div className="h-full flex flex-col">
      <motion.div
        initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.55, ease: EASE_SMOOTH }}
        className="flex items-center justify-between gap-4 mb-5"
      >
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#063D20] tracking-tight">
            {hc.featuredHeading || 'Featured Safety Products'}
          </h2>
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.12, ease: EASE_SMOOTH }}
            className="mt-1.5 h-1 w-14 origin-left rounded-full bg-[#FFD500]"
          />
        </div>

        <Link
          to="/catalogue"
          className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#063D20] hover:text-[#0B5D32] transition-colors flex-shrink-0"
        >
          <span>View All</span>
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      </motion.div>

      <div className={`grid ${gridColsClass} gap-2.5 sm:gap-3.5 flex-1`}>
        {items.map((product, idx) => (
          <FeaturedProductCard
            key={product._id || product.slug}
            product={product}
            idx={idx}
            isFinePointer={isFinePointer}
            prefersReduced={prefersReduced}
            onSelect={setSelectedProduct}
          />
        ))}
      </div>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );

  if (embedded) return content;

  return (
    <section className="py-10 lg:py-12 bg-[#F7FAF8] border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{content}</div>
    </section>
  );
}
