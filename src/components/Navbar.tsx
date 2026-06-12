import { motion } from 'motion/react';
import { Leaf, ShoppingBag, Truck, Heart } from 'lucide-react';

interface NavbarProps {
  cartItemsCount: number;
  onOpenCart: () => void;
  onScrollToSection: (id: string) => void;
  activeOrderExists: boolean;
  onOpenTracker: () => void;
}

export default function Navbar({
  cartItemsCount,
  onOpenCart,
  onScrollToSection,
  activeOrderExists,
  onOpenTracker,
}: NavbarProps) {
  return (
    <nav className="sticky top-0 z-40 w-full border-b border-stone-100 bg-stone-50/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Branding */}
        <div 
          className="flex cursor-pointer items-center gap-2 group"
          onClick={() => onScrollToSection('hero')}
          id="nav-logo"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-stone-50 transition-all duration-300 group-hover:bg-emerald-700 group-hover:rotate-12 shadow-sm shadow-emerald-600/20">
            <Leaf className="h-5.5 w-5.5" />
          </div>
          <div>
            <h1 className="font-sans text-lg font-bold tracking-tight text-stone-900 flex items-center gap-1.5 leading-none">
              Ambot365
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-2xs font-medium tracking-wide text-emerald-800 uppercase">
                Organic
              </span>
            </h1>
            <span className="text-2xs text-stone-500 font-mono tracking-wider">Local & Sustainable</span>
          </div>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-1">
          <button
            onClick={() => onScrollToSection('shop')}
            className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 transition-all hover:bg-stone-100 hover:text-stone-900"
            id="nav-btn-shop"
          >
            Harvest Shop
          </button>
          
          <button
            onClick={() => onScrollToSection('delivery')}
            className="rounded-lg px-4 py-2 text-sm font-medium text-stone-600 transition-all hover:bg-stone-100 hover:text-stone-900"
            id="nav-btn-delivery"
          >
            Delivery Simulator
          </button>

          {activeOrderExists && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={onOpenTracker}
              className="ml-2 flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200/50 hover:bg-emerald-200 transition-colors cursor-pointer"
              id="nav-btn-track"
            >
              <Truck className="h-3.5 w-3.5 animate-bounce" />
              Live Order Simulation
            </motion.button>
          )}
        </div>

        {/* Right Interactions */}
        <div className="flex items-center gap-3">
          {/* Favorites/Value badge */}
          <div className="hidden lg:flex items-center gap-1 text-stone-500 text-xs font-mono bg-stone-100 px-2.5 py-1 rounded-full border border-stone-200/40">
            <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500" />
            <span>Zero Plastic Packing</span>
          </div>

          {/* Cart Icon trigger */}
          <motion.button
            whileTap={{ scale: 0.93 }}
            onClick={onOpenCart}
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-800 shadow-sm transition-all hover:bg-stone-50 hover:text-stone-950 cursor-pointer"
            id="nav-cart-trigger"
          >
            <ShoppingBag className="h-5 w-5 stroke-[2]" />
            {cartItemsCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1.5 -right-1.5 flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-emerald-600 px-1 text-2xs font-extrabold text-white ring-4 ring-stone-50 shadow"
              >
                {cartItemsCount}
              </motion.span>
            )}
          </motion.button>
        </div>
      </div>
    </nav>
  );
}
