import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, Navigation, Compass, Sparkles, CheckCircle2, 
  Clock, Check, Truck, Home, Store, Map as MapIcon, ArrowRight
} from 'lucide-react';
import { OrderDetails, DeliveryStep } from '../types';

interface DeliverySimulatorProps {
  activeOrder: OrderDetails | null;
  onOrderCompleted: () => void;
  // Callback when user selects a custom grid location prior to ordering
  customerGridPos: { x: number; y: number; addressLabel: string };
  setCustomerGridPos: (pos: { x: number; y: number; addressLabel: string }) => void;
}

interface MapTile {
  x: number;
  y: number;
  type: 'road' | 'park' | 'residential' | 'store' | 'farm';
  name: string;
}

// 7x7 Local neighborhood definition
const NEIGHBORHOOD_GRID: MapTile[][] = [
  [
    { x: 0, y: 0, type: 'park', name: 'Pine Needle Reserve' },
    { x: 1, y: 0, type: 'road', name: 'Nectarine Ave' },
    { x: 2, y: 0, type: 'residential', name: 'Dewy Orchards' },
    { x: 3, y: 0, type: 'road', name: 'Nectarine Ave' },
    { x: 4, y: 0, type: 'residential', name: 'Willow Cottages' },
    { x: 5, y: 0, type: 'road', name: 'Nectarine Ave' },
    { x: 6, y: 0, type: 'farm', name: 'Bee Meadow Hive' },
  ],
  [
    { x: 0, y: 1, type: 'road', name: 'Clover Path' },
    { x: 1, y: 1, type: 'road', name: 'Clover Path' },
    { x: 2, y: 1, type: 'road', name: 'Clover Path' },
    { x: 3, y: 1, type: 'road', name: 'Clover Path' },
    { x: 4, y: 1, type: 'road', name: 'Clover Path' },
    { x: 5, y: 1, type: 'road', name: 'Clover Path' },
    { x: 6, y: 1, type: 'road', name: 'Clover Path' },
  ],
  [
    { x: 0, y: 2, type: 'residential', name: 'Fern Residence 1' },
    { x: 1, y: 2, type: 'road', name: 'Rosewood Trail' },
    { x: 2, y: 2, type: 'park', name: 'Eco Playgardens' },
    { x: 3, y: 2, type: 'road', name: 'Rosewood Trail' },
    { x: 4, y: 2, type: 'residential', name: 'Sunken Valley Apts' },
    { x: 5, y: 2, type: 'road', name: 'Rosewood Trail' },
    { x: 6, y: 2, type: 'park', name: 'Elderberry Hill' },
  ],
  [
    { x: 0, y: 3, type: 'road', name: 'Farm-to-Table Way' },
    { x: 1, y: 3, type: 'store', name: 'Ambot365 HQ' }, // Store
    { x: 2, y: 3, type: 'road', name: 'Farm-to-Table Way' },
    { x: 3, y: 3, type: 'road', name: 'Farm-to-Table Way' },
    { x: 4, y: 3, type: 'road', name: 'Farm-to-Table Way' },
    { x: 5, y: 3, type: 'road', name: 'Farm-to-Table Way' },
    { x: 6, y: 3, type: 'road', name: 'Farm-to-Table Way' },
  ],
  [
    { x: 0, y: 4, type: 'residential', name: 'Ivy Rowhouses' },
    { x: 1, y: 4, type: 'road', name: 'Sourdough Blvd' },
    { x: 2, y: 4, type: 'residential', name: 'Briar Lodge' },
    { x: 3, y: 4, type: 'road', name: 'Sourdough Blvd' },
    { x: 4, y: 4, type: 'residential', name: 'Maplewood Quarters' },
    { x: 5, y: 4, type: 'road', name: 'Sourdough Blvd' },
    { x: 6, y: 4, type: 'residential', name: 'Meadows Gated' },
  ],
  [
    { x: 0, y: 5, type: 'road', name: 'Honeybee Lane' },
    { x: 1, y: 5, type: 'road', name: 'Honeybee Lane' },
    { x: 2, y: 5, type: 'road', name: 'Honeybee Lane' },
    { x: 3, y: 5, type: 'road', name: 'Honeybee Lane' },
    { x: 4, y: 5, type: 'road', name: 'Honeybee Lane' },
    { x: 5, y: 5, type: 'road', name: 'Honeybee Lane' },
    { x: 6, y: 5, type: 'road', name: 'Honeybee Lane' },
  ],
  [
    { x: 0, y: 6, type: 'park', name: 'Windy Prairie' },
    { x: 1, y: 6, type: 'road', name: 'Soil Brook Path' },
    { x: 2, y: 6, type: 'residential', name: 'Creekwood Est.' },
    { x: 3, y: 6, type: 'road', name: 'Soil Brook Path' },
    { x: 4, y: 6, type: 'residential', name: 'Orchard Valley' },
    { x: 5, y: 6, type: 'road', name: 'Soil Brook Path' },
    { x: 6, y: 6, type: 'farm', name: 'Clover Pastures' },
  ]
];

const STORE_POS = { x: 1, y: 3 };

export default function DeliverySimulator({
  activeOrder,
  onOrderCompleted,
  customerGridPos,
  setCustomerGridPos,
}: DeliverySimulatorProps) {
  const [currentStep, setCurrentStep] = useState<DeliveryStep>('placed');
  const [courierPos, setCourierPos] = useState<{ x: number; y: number }>(STORE_POS);
  const [simulationActive, setSimulationActive] = useState(false);
  const [narrativeText, setNarrativeText] = useState('Select your home pin of the organic delivery area on the map grid.');
  
  // Timer references for custom async speedups
  const simTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-fill selected coordinate names
  const handleTileClick = (x: number, y: number, name: string, type: string) => {
    if (simulationActive) return; // ignore clicks during active deliveries
    if (x === STORE_POS.x && y === STORE_POS.y) return; // cannot select store itself

    // Use specific custom name or a clean house label
    const finalLabel = type === 'residential' || type === 'farm' ? name : `${name} House #${x}${y}`;
    setCustomerGridPos({ x, y, addressLabel: finalLabel });
    setNarrativeText(`Home pin set to "${finalLabel}". Add organic items, proceed to cart and place order to simulate delivery!`);
  };

  // Run simulation when an active order is placed
  useEffect(() => {
    if (!activeOrder) {
      setSimulationActive(false);
      setCourierPos(STORE_POS);
      setCurrentStep('placed');
      return;
    }

    setSimulationActive(true);
    setCourierPos(STORE_POS);
    setCurrentStep('placed');
    setNarrativeText('Greenhouse packaging started: Picking farm-fresh carrots, leafy kale, and sealing cream-top milk jars.');

    // 1. Placed -> Preparing (3 seconds)
    const prepTimer = setTimeout(() => {
      setCurrentStep('preparing');
      setNarrativeText('Zero-waste double verification: Checking all biological certification criteria & safely boxing delicate organic eggs.');
    }, 4000);

    // 2. Preparing -> Transit (7 seconds)
    const transitStartTimer = setTimeout(() => {
      setCurrentStep('transit');
      setNarrativeText('Courier Dispatched! Fresh eco-cargo cargo bike is moving on streets towards your destination...');
    }, 8500);

    return () => {
      clearTimeout(prepTimer);
      clearTimeout(transitStartTimer);
      if (simTimerRef.current) clearInterval(simTimerRef.current);
    };
  }, [activeOrder]);

  // Handle courier movement in transit
  useEffect(() => {
    if (currentStep !== 'transit' || !activeOrder) return;

    const targetX = customerGridPos.x;
    const targetY = customerGridPos.y;
    let currentX = STORE_POS.x;
    let currentY = STORE_POS.y;

    setCourierPos({ x: currentX, y: currentY });

    // Step courier along paths every 750ms to create visual feedback
    const interval = setInterval(() => {
      if (currentX === targetX && currentY === targetY) {
        // Arrived!
        clearInterval(interval);
        setCurrentStep('delivered');
        setNarrativeText(`Delivered safely! Fresh organic heritage goods are left on your rustic porch at "${customerGridPos.addressLabel}". Enjoy!`);
        return;
      }

      // Move cell-by-cell inside a simplified visual Manhattan grid movement
      if (currentX !== targetX) {
        currentX += targetX > currentX ? 1 : -1;
      } else if (currentY !== targetY) {
        currentY += targetY > currentY ? 1 : -1;
      }

      setCourierPos({ x: currentX, y: currentY });
      
      // Select narrative update depending on courier closeness
      const distance = Math.abs(currentX - targetX) + Math.abs(currentY - targetY);
      if (distance > 3) {
        setNarrativeText('Courier cruising speed: High energy cargo scooter moving through local green belts!');
      } else if (distance >= 1) {
        setNarrativeText('Courier nearby: Entering your local residential block, carrying fresh organic provisions.');
      }
    }, 900);

    simTimerRef.current = interval;
    return () => clearInterval(interval);
  }, [currentStep, activeOrder, customerGridPos]);

  // Handle step highlights
  const getStepClass = (step: DeliveryStep) => {
    const steps: DeliveryStep[] = ['placed', 'preparing', 'transit', 'delivered'];
    const activeIdx = steps.indexOf(currentStep);
    const stepIdx = steps.indexOf(step);

    if (stepIdx === activeIdx) return 'border-emerald-500 bg-emerald-50/70 text-emerald-950 shadow-sm';
    if (stepIdx < activeIdx) return 'border-stone-200 bg-stone-100 text-stone-500 line-through';
    return 'border-stone-100 bg-white text-stone-400 opacity-60';
  };

  return (
    <section id="delivery" className="scroll-mt-16 bg-stone-100/50 py-16 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header Block */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-2xs font-bold uppercase tracking-wider text-emerald-800 font-mono">
            <Compass className="h-3 w-3" />
            Zero-Emission Logistics
          </div>
          <h2 className="font-sans text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
            Integrated E-Commerce Delivery
          </h2>
          <p className="font-sans text-stone-500 text-sm leading-relaxed">
            Click anywhere on the neighborhood map grid to pin your delivery address. Place an order, and watch our 100% emission-free local transport system fulfill and track your organic harvest live!
          </p>
        </div>

        {/* Dashboard Grid split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Map Grid Panel */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/80 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-1.5">
                <MapIcon className="h-4.5 w-4.5 text-emerald-600" />
                <h3 className="font-sans text-sm font-bold text-stone-900">Neighborhood Dispatch Map</h3>
              </div>
              <span className="font-mono text-xs text-stone-500">7x7 Delivery Range</span>
            </div>

            {/* Simulated Live Grid map */}
            <div className="relative aspect-square w-full max-w-lg mx-auto bg-stone-100 rounded-2xl border border-stone-200 overflow-hidden">
              <div className="grid grid-cols-7 grid-rows-7 h-full w-full p-2.5 gap-1 shadow-inner">
                {NEIGHBORHOOD_GRID.map((row, y) =>
                  row.map((tile, x) => {
                    const isStore = tile.x === STORE_POS.x && tile.y === STORE_POS.y;
                    const isHomePin = tile.x === customerGridPos.x && tile.y === customerGridPos.y;
                    const isCourier = tile.x === courierPos.x && tile.y === courierPos.y;

                    // Determine tile visual layout colors
                    let bgClass = 'bg-stone-50/70 hover:bg-stone-100/90';
                    let labelColor = 'text-stone-400';
                    
                    if (tile.type === 'road') {
                      bgClass = 'bg-stone-200/60';
                    } else if (tile.type === 'park') {
                      bgClass = 'bg-emerald-50/45';
                    } else if (tile.type === 'farm') {
                      bgClass = 'bg-teal-50/60';
                    } else if (tile.type === 'residential') {
                      bgClass = 'bg-stone-50 border border-stone-200/40 hover:border-emerald-300';
                    }

                    return (
                      <div
                        key={`${x}-${y}`}
                        onClick={() => handleTileClick(tile.x, tile.y, tile.name, tile.type)}
                        className={`relative flex flex-col items-center justify-center rounded-lg text-center cursor-pointer transition-all duration-200 aspect-square select-none overflow-hidden ${bgClass}`}
                        title={`${tile.name} (${tile.type})`}
                      >
                        {/* Soft visual background coordinate indicators */}
                        <span className="absolute top-1 left-1.5 font-mono text-4xs text-stone-300 pointer-events-none">
                          {x},{y}
                        </span>

                        {/* Special active state layers */}
                        {isStore && (
                          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-emerald-600 text-stone-50 shadow-md transform scale-102 rounded-lg">
                            <Store className="h-5 w-5 animate-pulse" />
                            <span className="text-4xs font-mono font-bold mt-1 uppercase tracking-wider">Store</span>
                          </div>
                        )}

                        {isHomePin && !isStore && (
                          <motion.div 
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1.05, opacity: 1 }}
                            className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-teal-500 text-white shadow-lg rounded-lg border-2 border-white"
                          >
                            <Home className="h-5 w-5" />
                            <span className="text-4xs font-mono font-bold mt-1 uppercase tracking-wider">Home</span>
                          </motion.div>
                        )}

                        {/* The dynamic active Courier tracker layer */}
                        {isCourier && simulationActive && (
                          <motion.div
                            layoutId="live-courier"
                            transition={{ type: 'spring', stiffness: 90, damping: 14 }}
                            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-stone-900 text-emerald-400 font-extrabold rounded-lg shadow-lg border-2 border-emerald-400"
                          >
                            <Truck className="h-5 w-5 animate-bounce" />
                            <span className="text-4xs font-mono font-black animate-pulse">COURIER</span>
                          </motion.div>
                        )}

                        {/* Simple tile iconography if unpinned */}
                        {!isStore && !isHomePin && (!isCourier || !simulationActive) && (
                          <div className="flex flex-col items-center justify-center p-1 pointer-events-none opacity-80">
                            {tile.type === 'farm' && <Sparkles className="h-3 w-3 text-teal-600/60" />}
                            {tile.type === 'park' && <span className="text-emerald-800/40 text-xs font-bold">🌲</span>}
                            {tile.type === 'residential' && <span className="text-stone-400 font-sans text-3xs font-medium">🏡</span>}
                            <span className="text-4xs font-sans text-stone-500 line-clamp-1 scale-85 mt-1 font-medium tracking-tight">
                              {tile.name.split(' ')[0]}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Map Legend & Help */}
            <div className="flex flex-wrap items-center justify-center gap-4 text-3xs font-mono text-stone-500 pt-3 border-t border-stone-100">
              <div className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded bg-emerald-600 inline-block"/>
                <span>Ambot365 HQ</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded bg-teal-500 inline-block"/>
                <span>Your Selected Delivery Location</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded bg-stone-200 inline-block"/>
                <span>Navigable Local Street</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded bg-stone-900 inline-block"/>
                <span>Active Smart Courier Bike</span>
              </div>
            </div>
          </div>

          {/* Delivery tracking statuses & detail panel */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Real-time Narrative Block */}
            <div className="bg-emerald-800 text-stone-50 rounded-3xl p-5 border border-emerald-900/50 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-700/30 rounded-full blur-xl pointer-events-none"/>
              <div className="flex items-center gap-2 mb-2 font-mono text-2xs font-extrabold uppercase tracking-widest text-emerald-300">
                <Navigation className="h-3.5 w-3.5 animate-spin" />
                Live Dispatch Updates
              </div>
              <p className="font-sans text-sm font-semibold leading-relaxed" id="live-narrative-text">
                {narrativeText}
              </p>
            </div>

            {/* Tracking Milestones */}
            <div className="bg-white rounded-3xl border border-stone-200/80 p-5 shadow-sm space-y-4">
              <h3 className="font-sans text-sm font-bold text-stone-900 border-b border-stone-100 pb-2 flex items-center justify-between">
                <span>Fulfillment Steps</span>
                <span className="text-3xs font-mono font-medium rounded-full bg-stone-100 text-stone-600 px-2.5 py-0.5">
                  ID: {activeOrder ? activeOrder.id.substring(6) : 'NO_ACTIVE_ORDER'}
                </span>
              </h3>

              <div className="space-y-3">
                {/* 1. Placed */}
                <div className={`p-3 rounded-2xl border transition-all duration-300 flex items-start gap-3 ${getStepClass('placed')}`} id="step-placed">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white font-mono text-2xs font-bold">
                    {currentStep !== 'placed' && currentStep !== 'preparing' && currentStep !== 'transit' ? <Check className="h-3 w-3" /> : '1'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold leading-none mb-1">Harvest Packing Started</h4>
                    <p className="text-3xs text-stone-500 font-sans">Organic grocer hand-selects items from daily farmer harvests.</p>
                  </div>
                </div>

                {/* 2. Preparing */}
                <div className={`p-3 rounded-2xl border transition-all duration-300 flex items-start gap-3 ${getStepClass('preparing')}`} id="step-preparing">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white font-mono text-2xs font-bold">
                    {currentStep === 'transit' || currentStep === 'delivered' ? <Check className="h-3 w-3" /> : '2'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold leading-none mb-1">Quality Certified & Sealed</h4>
                    <p className="text-3xs text-stone-500 font-sans">Biodynamic audits verify clean compost inputs and perfect skins.</p>
                  </div>
                </div>

                {/* 3. Transit */}
                <div className={`p-3 rounded-2xl border transition-all duration-300 flex items-start gap-3 ${getStepClass('transit')}`} id="step-transit">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white font-mono text-2xs font-bold">
                    {currentStep === 'delivered' ? <Check className="h-3 w-3" /> : '3'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold leading-none mb-1">Out For Emission-Free Delivery</h4>
                    <p className="text-3xs text-stone-500 font-sans">Active tracker updates location live as local cargo bikes pedal.</p>
                  </div>
                </div>

                {/* 4. Delivered */}
                <div className={`p-3 rounded-2xl border transition-all duration-300 flex items-start gap-3 ${getStepClass('delivered')}`} id="step-delivered">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white font-mono text-2xs font-bold">
                    4
                  </div>
                  <div>
                    <h4 className="text-xs font-bold leading-none mb-1">Harvest Complete / Arrived</h4>
                    <p className="text-3xs text-stone-500 font-sans">Delivered box sits safely at recipient home address with a notification.</p>
                  </div>
                </div>
              </div>

              {/* Delivery Complete Celebration Overlay Card */}
              <AnimatePresence>
                {currentStep === 'delivered' && activeOrder && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-3.5 text-center mt-3"
                    id="delivery-complete-overlay"
                  >
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-stone-900 font-sans">Your Organic Box Has Arrived!</h4>
                      <p className="text-3xs text-stone-600 mt-0.5 leading-relaxed font-sans">
                        Fulfillment was completed in record speed using our zero-emission logistics bike! Enjoy your healthy nutrients.
                      </p>
                    </div>

                    {/* Receipt breakdown */}
                    <div className="rounded-lg bg-white p-3 text-left space-y-1.5 border border-stone-200/50">
                      <span className="text-4xs uppercase tracking-wider font-mono text-stone-400 font-bold block">Simulated Delivery Receipt</span>
                      <div className="space-y-1 text-3xs font-mono text-stone-600">
                        <div className="flex justify-between">
                          <span>Recipient:</span>
                          <span className="text-stone-900 font-bold">{activeOrder.customerName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Address Pin:</span>
                          <span className="text-stone-900 font-bold max-w-[170px] truncate">{customerGridPos.addressLabel}</span>
                        </div>
                        <div className="flex justify-between border-t border-stone-100 pt-1 text-2xs font-extrabold text-emerald-800">
                          <span>Simulated Paid Total:</span>
                          <span>${activeOrder.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={onOrderCompleted}
                      className="w-full rounded-xl bg-emerald-600 py-2.5 text-2xs font-bold uppercase tracking-wider text-stone-50 hover:bg-emerald-700 transition-all shadow-xs cursor-pointer"
                      id="btn-complete-acknowledgement"
                    >
                      Collect Harvest & Clear Dashboard
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
          </div>
        </div>
      </div>
    </section>
  );
}
