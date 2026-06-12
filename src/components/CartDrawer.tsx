import { motion } from 'motion/react';
import { X, Trash2, Gift, Truck, ShieldCheck, Heart } from 'lucide-react';
import { CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  customerName: string;
  setCustomerName: (name: string) => void;
  customerPhone: string;
  setCustomerPhone: (phone: string) => void;
  onPlaceOrder: () => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQty,
  onRemoveItem,
  customerName,
  setCustomerName,
  customerPhone,
  setCustomerPhone,
  onPlaceOrder,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const deliveryThreshold = 45;
  const giftThreshold = 65;

  const isFreeDelivery = subtotal >= deliveryThreshold;
  const deliveryFee = subtotal === 0 ? 0 : (isFreeDelivery ? 0 : 4.99);
  const isGiftEarned = subtotal >= giftThreshold;
  const total = subtotal + deliveryFee;

  // Calculate percentages for the reward meters
  const deliveryProgress = Math.min((subtotal / deliveryThreshold) * 100, 100);
  const giftProgress = Math.min((subtotal / giftThreshold) * 100, 100);

  return (
    <>
      {/* Backdrop overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black"
        id="cart-drawer-backdrop"
      />

      {/* Drawer Panel */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'tween', duration: 0.35, ease: 'easeInOut' }}
        className="fixed right-0 top-0 bottom-0 z-50 flex h-full w-full max-w-md flex-col bg-stone-50 shadow-2xl border-l border-stone-200/60"
        id="cart-drawer-panel"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200/60 bg-white p-4">
          <div className="flex items-center gap-2">
            <h2 className="font-sans text-base font-bold text-stone-900">Your Fresh Harvest</h2>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-2xs font-extrabold text-emerald-800 font-mono">
              {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition-colors cursor-pointer"
            id="btn-close-cart"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-16 space-y-4">
              <div className="relative mb-2">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Gift className="h-8 w-8 opacity-40" />
                </div>
                <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-stone-50 text-2xs font-mono font-bold">
                  0
                </span>
              </div>
              <div>
                <p className="font-sans text-sm font-semibold text-stone-900">No Fresh Harvest Added</p>
                <p className="max-w-xs mt-1 text-xs text-stone-500 leading-relaxed font-sans">
                  Browse our organic heritage carrots, sweet berries, and grass-fed butter to start building your basket!
                </p>
              </div>
              <button
                onClick={onClose}
                className="rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-stone-50 hover:bg-emerald-700 transition-all cursor-pointer"
                id="btn-close-cart-browse"
              >
                Browse Shop
              </button>
            </div>
          ) : (
            <>
              {/* Gamification progress bars */}
              <div className="rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-xs space-y-3.5">
                {/* 1. Free Delivery goal */}
                <div>
                  <div className="flex items-center justify-between text-2xs font-mono font-extrabold pb-1.5">
                    <span className="flex items-center gap-1 text-stone-700 uppercase">
                      <Truck className="h-3.5 w-3.5 text-emerald-600" />
                      Free Local Farm Delivery
                    </span>
                    <span className={isFreeDelivery ? 'text-emerald-700' : 'text-stone-500'}>
                      {isFreeDelivery ? 'ACHIEVED' : `$${(deliveryThreshold - subtotal).toFixed(2)} to go!`}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                    <motion.div
                      className="h-full bg-emerald-600"
                      initial={{ width: 0 }}
                      animate={{ width: `${deliveryProgress}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                {/* 2. Complimentary Gift goal */}
                <div>
                  <div className="flex items-center justify-between text-2xs font-mono font-extrabold pb-1.5">
                    <span className="flex items-center gap-1 text-stone-700 uppercase">
                      <Gift className="h-3.5 w-3.5 text-emerald-600" />
                      Complimentary Herb Bundle
                    </span>
                    <span className={isGiftEarned ? 'text-emerald-700 font-black' : 'text-stone-500'}>
                      {isGiftEarned ? 'EARNED! 🌿' : `$${(giftThreshold - subtotal).toFixed(2)} to go!`}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                    <motion.div
                      className="h-full bg-teal-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${giftProgress}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2 border-t border-stone-100 pt-3">
                <span className="text-2xs uppercase tracking-wider font-mono font-bold text-stone-400 block pb-1">
                  Selected Produce ({cartItems.length})
                </span>
                {cartItems.map((item) => (
                  <div
                    key={item.product.id}
                    className="flex items-center gap-3 rounded-xl border border-stone-200/50 bg-white p-2.5 transition-shadow hover:shadow-xs"
                    id={`cart-item-${item.product.id}`}
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover bg-stone-50 border border-stone-100"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="font-mono text-4xs uppercase tracking-wider text-emerald-800 font-bold block mb-0.5">
                        {item.product.farm}
                      </span>
                      <h4 className="text-xs font-semibold text-stone-900 truncate">
                        {item.product.name}
                      </h4>
                      <p className="text-3xs text-stone-400 font-mono">
                        ${item.product.price.toFixed(2)} / {item.product.unit}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className="text-xs font-extrabold text-stone-900 font-mono">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                      {/* Counter actions inside cart */}
                      <div className="flex items-center gap-1.5 rounded-lg bg-stone-100 p-0.5">
                        <button
                          onClick={() => onUpdateQty(item.product.id, -1)}
                          className="flex h-5 w-5 items-center justify-center rounded-sm bg-white text-stone-700 shadow-2xs hover:bg-stone-50 cursor-pointer"
                          id={`btn-cart-dec-${item.product.id}`}
                        >
                          -
                        </button>
                        <span className="w-4 text-center text-3xs font-bold text-stone-800 font-mono">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQty(item.product.id, 1)}
                          disabled={item.quantity >= item.product.stock}
                          className="flex h-5 w-5 items-center justify-center rounded-sm bg-white text-stone-700 shadow-2xs hover:bg-stone-50 disabled:opacity-45 cursor-pointer"
                          id={`btn-cart-inc-${item.product.id}`}
                        >
                          +
                        </button>
                        <button
                          onClick={() => onRemoveItem(item.product.id)}
                          className="ml-1 text-stone-400 hover:text-red-500 transition-colors p-0.5 cursor-pointer"
                          title="Remove item"
                          id={`btn-cart-del-${item.product.id}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery Details Entry */}
              <div className="space-y-2 border-t border-stone-200/60 pt-4">
                <span className="text-2xs uppercase tracking-wider font-mono font-bold text-stone-400 block">
                  Delivery Details
                </span>
                <div className="rounded-xl border border-stone-200/80 bg-stone-100/50 p-3 space-y-2.5">
                  <div>
                    <label className="block text-4xs uppercase font-mono tracking-wider text-stone-500 font-bold mb-1">
                      Recipient Name
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Robin Greenwell"
                      className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-sans"
                      id="input-customer-name"
                    />
                  </div>
                  <div>
                    <label className="block text-4xs uppercase font-mono tracking-wider text-stone-500 font-bold mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="text"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="e.g. (555) 019-2834"
                      className="w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-900 outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-sans"
                      id="input-customer-phone"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Billing & Checkout button */}
        {cartItems.length > 0 && (
          <div className="border-t border-stone-200 bg-white p-4 space-y-3 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
            <div className="space-y-1.5 text-xs font-sans text-stone-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-mono text-stone-900 font-semibold">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Local Eco-Delivery Fee</span>
                <span className="font-mono text-stone-900 font-semibold">
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-700 font-bold">FREE</span>
                  ) : (
                    `$${deliveryFee.toFixed(2)}`
                  )}
                </span>
              </div>
              {isGiftEarned && (
                <div className="flex justify-between text-emerald-800 bg-emerald-50 px-2 py-1 rounded-sm text-3xs font-mono font-medium">
                  <span className="flex items-center gap-1">
                    <Gift className="h-3 w-3" />
                    Complementary Basket Active:
                  </span>
                  <span>Fresh Rosemary Bundle</span>
                </div>
              )}
              <div className="flex justify-between border-t border-stone-100 pt-2 text-sm font-bold text-stone-900">
                <span>Grand Total</span>
                <span className="font-mono text-emerald-800 font-black">${total.toFixed(2)}</span>
              </div>
            </div>

            {/* Validation warning */}
            {(!customerName.trim() || !customerPhone.trim()) && (
              <p className="text-3xs text-center text-amber-700 bg-amber-50 rounded-lg p-2 leading-relaxed">
                Please complete recipient <strong>Name & Phone</strong> above to dispatch courier simulation.
              </p>
            )}

            <button
              onClick={onPlaceOrder}
              disabled={!customerName.trim() || !customerPhone.trim()}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-bold uppercase tracking-wider text-stone-50 transition-all hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-emerald-600/15 cursor-pointer"
              id="btn-checkout-place"
            >
              <ShieldCheck className="h-4.5 w-4.5" />
              Place Order & Track Live 🚚
            </button>
            <div className="flex items-center justify-center gap-1.5 text-4xs font-mono text-stone-400">
              <Heart className="h-3 w-3 text-rose-500 fill-rose-500" />
              <span>Sourced 100% locally with bio-certified farms</span>
            </div>
          </div>
        )}
      </motion.div>
    </>
  );
}
