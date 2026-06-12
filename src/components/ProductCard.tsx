import { motion } from 'motion/react';
import { Plus, Minus, Star, ShieldCheck, HeartPulse } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  qtyInCart: number;
  index: number;
  categoryKey: string;
  onAddToCart: () => void;
  onRemoveFromCart: () => void;
  key?: string;
}

export default function ProductCard({
  product,
  qtyInCart,
  index,
  categoryKey,
  onAddToCart,
  onRemoveFromCart,
}: ProductCardProps) {
  return (
    <motion.div
      key={`${product.id}-${categoryKey}`}
      initial={{ y: -800, opacity: 0, scale: 0.9 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: 150, opacity: 0, scale: 0.9 }}
      transition={{
        type: 'spring',
        stiffness: 85,
        damping: 16,
        mass: 1.25,
        delay: (index % 4) * 0.12, // beautiful staggered high-altitude waterfall drop
      }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-3 shadow-xs hover:shadow-lg hover:border-emerald-200/50 hover:-translate-y-0.5 transition-all duration-300"
      id={`product-card-${product.id}`}
    >
      {/* Organic Badge & Details Overlay */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-stone-50">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        
        {/* Certification pill */}
        <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-3xs font-bold uppercase tracking-wider text-emerald-800 shadow-xs backdrop-blur-xs">
          <ShieldCheck className="h-3 w-3 text-emerald-600 stroke-[2.5]" />
          {product.organicCert.split(' ')[0]} {product.organicCert.split(' ')[1] || ''}
        </span>

        {/* Nutritional tag */}
        <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-stone-900/80 px-2 py-0.5 text-3xs font-mono text-stone-200 backdrop-blur-xs">
          <HeartPulse className="h-2.5 w-2.5 text-emerald-400" />
          <span>{product.nutrients.calories} kcal</span>
          {product.nutrients.fiber && (
            <>
              <span className="opacity-40">•</span>
              <span>{product.nutrients.fiber} fiber</span>
            </>
          )}
        </span>
      </div>

      {/* Content */}
      <div className="mt-3 flex flex-1 flex-col">
        {/* Farm origin */}
        <span className="font-mono text-2xs uppercase tracking-widest text-emerald-700 font-bold block mb-0.5">
          {product.farm}
        </span>
        
        {/* Title */}
        <h3 className="font-sans text-sm font-semibold tracking-tight text-stone-900 line-clamp-1">
          {product.name}
        </h3>

        {/* Description */}
        <p className="mt-1 flex-1 font-sans text-xs text-stone-500 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        {/* Rating and Nutritional details */}
        <div className="mt-2.5 flex items-center justify-between border-t border-stone-100 pt-2 text-3xs text-stone-500 font-mono">
          <div className="flex items-center gap-0.5 text-amber-500 font-bold">
            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
            <span>{product.rating}</span>
          </div>
          <span className="text-stone-400 capitalize bg-stone-100 rounded px-1.5 py-0.5">
            {product.category}
          </span>
        </div>

        {/* Purchase & Price section */}
        <div className="mt-3.5 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm font-black tracking-tight text-stone-900">
              ${product.price ? product.price.toFixed(2) : '3.50'}
            </span>
            <span className="text-3xs text-stone-400 uppercase tracking-wider font-mono">
              per {product.unit}
            </span>
          </div>

          {/* Cart Control State */}
          {qtyInCart > 0 ? (
            <div className="flex items-center gap-1 rounded-xl bg-emerald-50 p-1 border border-emerald-200/40">
              <button
                onClick={onRemoveFromCart}
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-emerald-800 border border-emerald-200/50 hover:bg-emerald-100 transition-all cursor-pointer"
                aria-label="Remove item"
                id={`btn-remove-${product.id}`}
              >
                <Minus className="h-3 w-3" />
              </button>
              
              <span className="w-6 text-center text-xs font-bold text-emerald-950 font-mono">
                {qtyInCart}
              </span>
              
              <button
                onClick={onAddToCart}
                disabled={qtyInCart >= product.stock}
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                aria-label="Add item"
                id={`btn-add-more-${product.id}`}
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onAddToCart}
              className="flex h-8 px-3 items-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-stone-50 select-none hover:bg-emerald-700 transition-all cursor-pointer shadow-sm shadow-emerald-600/10"
              id={`btn-add-to-cart-${product.id}`}
            >
              <Plus className="h-3 w-3" />
              Add
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
