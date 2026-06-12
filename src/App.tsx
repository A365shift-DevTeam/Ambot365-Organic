import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Leaf, Info, Search, Heart, RefreshCw, Sparkles, Check, 
  HelpCircle, Sprout, ShoppingCart, SlidersHorizontal, ChevronRight, ShieldAlert, BadgeInfo
} from 'lucide-react';

import { Product, CartItem, OrderDetails } from './types';
import { PRODUCTS, CATEGORIES } from './data/products';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import CartDrawer from './components/CartDrawer';
import DeliverySimulator from './components/DeliverySimulator';

export default function App() {
  // --- STATE ---
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerGridPos, setCustomerGridPos] = useState({ 
    x: 4, 
    y: 2, 
    addressLabel: 'Sunken Valley Apts' 
  });
  
  const [activeOrder, setActiveOrder] = useState<OrderDetails | null>(null);
  const [animationKeyReset, setAnimationKeyReset] = useState<number>(0);

  // --- DERIVED STATE ---
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            product.farm.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const cartItemsCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [cart]);

  // --- ACTIONS ---
  const handleAddToCart = (product: Product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prevCart; // limit stock
        return prevCart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const handleRemoveOneFromCart = (productId: string) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === productId);
      if (!existing) return prevCart;
      if (existing.quantity === 1) {
        return prevCart.filter((item) => item.product.id !== productId);
      }
      return prevCart.map((item) =>
        item.product.id === productId ? { ...item, quantity: item.quantity - 1 } : item
      );
    });
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prevCart) => {
      return prevCart.map((item) => {
        if (item.product.id !== productId) return item;
        const newQty = item.quantity + delta;
        if (newQty <= 0) return null;
        if (newQty > item.product.stock) return item; // limit stock
        return { ...item, quantity: newQty };
      }).filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveWholeItem = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  // Reset animations manually to trigger the drop cascade
  const handleResetDropAnimations = () => {
    setAnimationKeyReset(prev => prev + 1);
  };

  // Place order triggers the live simulation transit
  const handlePlaceOrder = () => {
    if (cart.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim()) {
      alert("Please provide a name and contact phone number to dispatch the courier.");
      return;
    }

    const deliveryFee = subtotal >= 45 ? 0 : 4.99;
    const isGiftEarned = subtotal >= 65;

    const newOrder: OrderDetails = {
      id: `order-${Math.floor(100000 + Math.random() * 900000)}`,
      items: [...cart],
      subtotal: subtotal,
      deliveryFee: deliveryFee,
      discount: 0,
      total: subtotal + deliveryFee,
      customerName: customerName,
      customerPhone: customerPhone,
      customerAddress: customerGridPos.addressLabel,
      createdAt: new Date().toLocaleTimeString(),
      giftEarned: isGiftEarned
    };

    setActiveOrder(newOrder);
    setDrawerOpen(false);

    // Scroll automatically with a beautiful slide to the "Delivery Simulator" section
    setTimeout(() => {
      const el = document.getElementById('delivery');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 450);
  };

  const handleOrderCompletedAcknowledgement = () => {
    // Clear active order and cart inputs
    setActiveOrder(null);
    setCart([]);
  };

  // Smooth scroll helper
  const handleScrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900 selection:bg-emerald-500 selection:text-white relative">
      
      {/* Dynamic Earth Bar Announcement */}
      <div className="bg-stone-900 text-stone-200 py-1.5 text-center text-3xs font-mono font-semibold tracking-wider flex items-center justify-center gap-2 px-4 shadow-sm z-50 relative border-b border-stone-800">
        <Sprout className="h-3 w-3 text-emerald-400" />
        <span>EARLY HARVEST SPECIAL: FREE DELICATE DELIVERY ON ALL ORDERS OVER $45 🥬</span>
        <span className="opacity-35">|</span>
        <span className="text-emerald-300">100% UNPLASTIC RUSTIC COTTON BAGS APPLIED BY DEFAULT</span>
      </div>

      {/* Styled Sticky Navbar */}
      <Navbar
        cartItemsCount={cartItemsCount}
        onOpenCart={() => setDrawerOpen(true)}
        onScrollToSection={handleScrollToSection}
        activeOrderExists={activeOrder !== null}
        onOpenTracker={() => handleScrollToSection('delivery')}
      />

      {/* Hero Welcome Intro Section */}
      <section id="hero" className="relative overflow-hidden py-16 sm:py-24 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-emerald-50/75 via-stone-50 to-stone-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Promo Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100/80 border border-emerald-200/50 px-3.5 py-1 text-2xs font-extrabold uppercase tracking-widest text-emerald-800 font-mono">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
                No Artificial Additives, Strictly Harvested Daily
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-stone-900 leading-[1.1] max-w-2xl">
                Nurtured by <span className="text-emerald-700 italic">Earth</span>, Delivered by <span className="relative inline-block text-stone-900 font-bold decoration-emerald-500 underline decoration-wavy underline-offset-6">Green Cargo</span>.
              </h1>

              <p className="font-sans text-stone-500 text-sm sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0">
                Taste the pristine difference of 100% bio-certified ingredients sourced directly from third-generation family estates. Handpicked at sunrise, packaged in biodegradable fiber, and carted to your doorstep via our zero-emission logistics system.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <button
                  onClick={() => handleScrollToSection('shop')}
                  className="rounded-xl bg-emerald-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-stone-50 hover:bg-emerald-700 transition-all cursor-pointer shadow-md shadow-emerald-700/15 flex items-center gap-1.5"
                  id="hero-cta-shop"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Explore Farm Harvest
                </button>
                <button
                  onClick={() => handleScrollToSection('delivery')}
                  className="rounded-xl border border-stone-300 bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-stone-700 hover:bg-stone-50 transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
                  id="hero-cta-delivery"
                >
                  Configure Delivery Pin Map
                </button>
              </div>

              {/* Little bullet stat boxes */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-stone-200/50 max-w-lg mx-auto lg:mx-0">
                <div className="text-center lg:text-left">
                  <span className="block font-serif text-2xl font-bold text-emerald-800 leading-none">17 Min</span>
                  <span className="font-mono text-4xs uppercase tracking-wide text-stone-400 font-bold">Avg bike transit</span>
                </div>
                <div className="text-center lg:text-left">
                  <span className="block font-serif text-2xl font-bold text-emerald-800 leading-none">100%</span>
                  <span className="font-mono text-4xs uppercase tracking-wide text-stone-400 font-bold">Certified Organic</span>
                </div>
                <div className="text-center lg:text-left">
                  <span className="block font-serif text-2xl font-bold text-emerald-800 leading-none">Zero</span>
                  <span className="font-mono text-4xs uppercase tracking-wide text-stone-400 font-bold">Plastic Packing</span>
                </div>
              </div>
            </div>

            {/* Aesthetic Herb Display Hero Art */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="absolute inset-0 bg-emerald-100 rounded-full blur-3xl opacity-35 transform -translate-y-10 scale-90 pointer-events-none" />
              
              <div className="relative max-w-sm rounded-3xl border border-stone-200/80 bg-white p-4.5 shadow-xl rotate-1 hover:rotate-0 transition-all duration-300">
                <img
                  src="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop"
                  alt="Fresh organic market basket"
                  className="rounded-2xl h-64 w-full object-cover shadow-sm bg-stone-50"
                  referrerPolicy="no-referrer"
                />
                
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-3xs font-extrabold uppercase tracking-wide text-emerald-800">
                      Featured Harvest Box
                    </span>
                    <span className="font-mono text-xs font-bold text-stone-500">$34.50</span>
                  </div>
                  <h3 className="font-sans text-sm font-bold text-stone-900 leading-tight">
                    Windy Willows Seasonal Assortment
                  </h3>
                  <p className="font-sans text-xs text-stone-500 leading-relaxed">
                    A curated selection of colorful carrots, crisp garden kale, and soil-certified mushrooms box.
                  </p>
                  <p className="text-3xs font-mono text-emerald-700 bg-emerald-50 p-2 rounded-lg mt-1 flex items-center gap-1">
                    <Info className="h-3.5 w-3.5" />
                    Bikes transport within 3 miles radius of HQ.
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Local Farming Family Partners Showcase */}
      <section className="bg-stone-100/40 py-12 px-4 sm:px-6 lg:px-8 border-y border-stone-200/50">
        <div className="mx-auto max-w-7xl">
          <span className="text-center block font-mono text-4xs uppercase tracking-widest text-stone-400 font-bold mb-4">
            Meet the Regenerative Pioneers
          </span>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 items-center">
            
            {/* Partner 1 */}
            <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-stone-200/55 hover:shadow-xs transition-shadow">
              <span className="text-2xl">🌾</span>
              <div>
                <h4 className="text-xs font-bold text-stone-800">Windy Willows</h4>
                <p className="text-4xs text-stone-400 font-mono">Biodynamic Carrots & Kale</p>
              </div>
            </div>

            {/* Partner 2 */}
            <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-stone-200/55 hover:shadow-xs transition-shadow">
              <span className="text-2xl">🍎</span>
              <div>
                <h4 className="text-xs font-bold text-stone-800">Oak Ridge Orchards</h4>
                <p className="text-4xs text-stone-400 font-mono">Heritage Pesticide-Free Apples</p>
              </div>
            </div>

            {/* Partner 3 */}
            <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-stone-200/55 hover:shadow-xs transition-shadow">
              <span className="text-2xl">🥛</span>
              <div>
                <h4 className="text-xs font-bold text-stone-800">Clover Hill Grasslands</h4>
                <p className="text-4xs text-stone-400 font-mono">Golden Culture Cream-top Milk</p>
              </div>
            </div>

            {/* Partner 4 */}
            <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-stone-200/55 hover:shadow-xs transition-shadow">
              <span className="text-2xl">🥖</span>
              <div>
                <h4 className="text-xs font-bold text-stone-800">Rising Hearth</h4>
                <p className="text-4xs text-stone-400 font-mono">Fermented Ancient Grains Sourdough</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Main Harvest Shop Section */}
      <section id="shop" className="scroll-mt-16 py-16 px-4 sm:px-6 lg:px-8 mx-auto max-w-7xl">
        
        {/* Title Block with Interactive Drop triggers */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 pb-6 border-b border-stone-200/60">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1 text-2xs uppercase tracking-widest font-mono text-emerald-800 font-extrabold bg-emerald-50 px-2.5 py-0.5 rounded-full">
              <Sprout className="h-3 w-3" />
              Daily Harvest Shop
            </span>
            <h2 className="font-serif text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
              Fresh Organic Marketplace
            </h2>
            <p className="text-xs text-stone-500 font-sans max-w-xl">
              Watch products rain down from above! Our products automatically drop from top into their exact positions on mount or whenever you filter by category.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Interactive reset triggers */}
            <button
              onClick={handleResetDropAnimations}
              className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50 transition-all cursor-pointer shadow-xs active:scale-97"
              title="Click to rain products again!"
              id="btn-trigger-rain"
            >
              <RefreshCw className="h-3.5 w-3.5 text-emerald-600 animate-spin-slow" />
              Rain Down Products 🌧️
            </button>
          </div>
        </div>

        {/* Filters and search bar block */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          
          {/* Category Tabs list */}
          <div className="flex flex-wrap items-center gap-1.5" id="category-tabs-container">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    // Also trigger cascade animation reset on button click!
                    setAnimationKeyReset(prev => prev + 1);
                  }}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-600 text-stone-50 shadow-md shadow-emerald-600/10'
                      : 'bg-white border border-stone-200/80 text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                  }`}
                  id={`tab-category-${cat.id}`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Search box overlay */}
          <div className="relative w-full lg:max-w-xs">
            <span className="absolute inset-y-0 left-3 flex items-center text-stone-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                // Trigger drop cascade on typing search to drop matches down!
                setAnimationKeyReset(prev => prev + 1);
              }}
              placeholder="Search heirloom carrots, sourdough..."
              className="w-full rounded-xl border border-stone-200 bg-white pl-9 pr-4 py-2 text-xs text-stone-900 outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-sans"
              id="input-product-search"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-3 flex items-center text-stone-400 hover:text-stone-600 text-xs font-mono font-bold cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Main interactive grid showing products with the rain-down animation */}
        <AnimatePresence mode="popLayout">
          {filteredProducts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-16 text-center border-2 border-dashed border-stone-200 rounded-3xl bg-white space-y-3"
              id="products-empty-state"
            >
              <span className="text-3xl font-bold">🌾</span>
              <p className="font-sans text-sm font-bold text-stone-800">No Harvest Matches Found</p>
              <p className="text-xs text-stone-400 font-sans max-w-sm mx-auto leading-relaxed">
                We couldn't locate any organic goods for your current filter/search. Try picking a different catalog category or clear search!
              </p>
              <button
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-2xs font-bold text-stone-50 hover:bg-emerald-700 transition-colors cursor-pointer"
                id="btn-reset-filters"
              >
                Reset Marketplace catalog
              </button>
            </motion.div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              id="products-grid-container"
            >
              {filteredProducts.map((product, idx) => {
                const cartQty = cart.find((item) => item.product.id === product.id)?.quantity || 0;
                return (
                  <ProductCard
                    key={`${product.id}-${activeCategory}-${animationKeyReset}`}
                    product={product}
                    qtyInCart={cartQty}
                    index={idx}
                    categoryKey={`${activeCategory}-${animationKeyReset}`}
                    onAddToCart={() => handleAddToCart(product)}
                    onRemoveFromCart={() => handleRemoveOneFromCart(product.id)}
                  />
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

      </section>

      {/* Integrated E-Commerce Delivery simulator system */}
      <DeliverySimulator
        activeOrder={activeOrder}
        onOrderCompleted={handleOrderCompletedAcknowledgement}
        customerGridPos={customerGridPos}
        setCustomerGridPos={setCustomerGridPos}
      />

      {/* Earth Trust / Features Info panel banner */}
      <section className="bg-stone-900 text-stone-300 py-16 px-4 sm:px-6 lg:px-8 border-t border-stone-800">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
            
            <div className="space-y-2.5">
              <span className="h-8 w-8 rounded-lg bg-emerald-700 text-emerald-100 flex items-center justify-center font-bold text-xs">01</span>
              <h4 className="font-serif text-lg font-bold text-stone-100">Regenerative Farming Sourced</h4>
              <p className="text-xs text-stone-400 leading-relaxed">
                Every carrot stem, crop head, and whole milk carton is linked to local bio-farms that implement active soil rotation, no chemical treatments, and carbon capture pathways.
              </p>
            </div>

            <div className="space-y-2.5">
              <span className="h-8 w-8 rounded-lg bg-emerald-700 text-emerald-100 flex items-center justify-center font-bold text-xs">02</span>
              <h4 className="font-serif text-lg font-bold text-stone-100">Zero-Waste Direct Packaging</h4>
              <p className="text-xs text-stone-400 leading-relaxed">
                We use raw cotton fiber bags and reusable glass containers. Return your glass jars with your scooter courier on your next delivery to earn complimentary seed packets!
              </p>
            </div>

            <div className="space-y-2.5">
              <span className="h-8 w-8 rounded-lg bg-emerald-700 text-emerald-100 flex items-center justify-center font-bold text-xs">03</span>
              <h4 className="font-serif text-lg font-bold text-stone-100">Live Smart Scooter Logistics</h4>
              <p className="text-xs text-stone-400 leading-relaxed">
                Our bespoke 7x7 district delivery routes utilize 100% emission-free heavy-duty cargo electric bicycles and eco scooters, reducing town carbon footprint on every organic harvest order.
              </p>
            </div>

          </div>

          {/* Humble credit and copyright */}
          <div className="border-t border-stone-800 mt-16 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-3xs font-mono text-stone-500">
            <span>© 2026 Ambot365 Market. Sourced locally with love.</span>
            <div className="flex items-center gap-4">
              <span>USDA Organic Approved</span>
              <span>•</span>
              <span>Demeter Biodynamic Accredited</span>
            </div>
          </div>
        </div>
      </section>

      {/* Cart Drawer sidebar */}
      <AnimatePresence>
        {drawerOpen && (
          <CartDrawer
            isOpen={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            cartItems={cart}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveWholeItem}
            customerName={customerName}
            setCustomerName={setCustomerName}
            customerPhone={customerPhone}
            setCustomerPhone={setCustomerPhone}
            onPlaceOrder={handlePlaceOrder}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
