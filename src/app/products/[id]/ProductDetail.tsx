"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Minus, Plus, ChevronLeft, ChevronRight, Truck, Wallet, MapPin, MessageCircle, Check, X, ZoomIn } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { FavouriteHeart } from "@/components/FavouriteHeart";
import { trackViewItem, trackWhatsAppOrderClick } from "@/lib/analytics";
import { whatsappUrl } from "@/lib/contact";

interface Product {
  _id: string; id: string; name: string; price: number; compareAtPrice?: number;
  description: string; images: string[]; category: string; slug: string;
  material: string; dimensions: string; weight: string; color: string;
  colors: string[]; stock: number; rating: number; reviewCount: number;
}

interface CrossSellItem {
  _id: string; id: string; name: string; price: number; images: string[]; slug: string;
}

// Admin-entered descriptions often use "•" to mark feature bullets, but they
// were being stored/rendered as one flat string — split on it so bullets
// render as an actual list instead of running together as a paragraph.
function parseDescription(desc: string): { intro: string; bullets: string[] } {
  if (!desc.includes("•")) return { intro: desc, bullets: [] };
  const parts = desc.split("•").map((s) => s.trim()).filter(Boolean);
  return { intro: parts[0] || "", bullets: parts.slice(1) };
}

export default function ProductDetail({ slug }: { slug: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [crossSell, setCrossSell] = useState<CrossSellItem[]>([]);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [imgZoomed, setImgZoomed] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const lastTapRef = useRef(0);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products/${slug}`)
      .then((r) => r.json())
      .then((d) => {
        // A 404 returns {error} — treat anything without a product as not found.
        const p: Product | null = d.product || null;
        setProduct(p);
        setSelectedColor(p?.color || p?.colors?.[0]);
        if (p) trackViewItem({ item_id: p._id || p.id, item_name: p.name, price: p.price, quantity: 1 });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  // "Pairs well with" — CLAUDE.md/DESIGN.md both call for this cross-sell row.
  // Same-category products, current one excluded; section stays hidden if empty
  // rather than show an awkward "nothing to pair" state.
  useEffect(() => {
    if (!product?.category) { setCrossSell([]); return; }
    const currentId = product._id || product.id;
    fetch(`/api/products?category=${encodeURIComponent(product.category)}&limit=4`)
      .then((r) => r.json())
      .then((d) => {
        const items: CrossSellItem[] = (d.products || []).filter((p: CrossSellItem) => (p._id || p.id) !== currentId);
        setCrossSell(items.slice(0, 3));
      })
      .catch(() => setCrossSell([]));
  }, [product?.category, product?._id, product?.id]);

  useEffect(() => {
    document.body.style.overflow = zoomOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [zoomOpen]);

  // Zoom substitutes for touch — the #1 online fashion anxiety, per DESIGN.md.
  // Double-tap toggles a 2x view; while zoomed, the image overflows its
  // container so native touch/scroll panning takes you around it — simpler
  // and more reliable than hand-rolled pinch-gesture math.
  const handleImageTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 300) {
      setImgZoomed((z) => !z);
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-7 h-7 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" /></div>;

  if (!product) return (
    <div className="min-h-screen flex items-center justify-center px-5">
      <div className="text-center">
        <h1 className="font-serif text-2xl sm:text-3xl text-luxury-black mb-3">Product Not Found</h1>
        <Link href="/products" className="text-luxury-gold hover:underline text-sm">Back to Collection</Link>
      </div>
    </div>
  );

  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 5;
  const productUrl = typeof window !== "undefined" ? window.location.href : "";
  const waOrderHref = whatsappUrl(`Hi! I want to order: ${product.name}${selectedColor ? ` (${selectedColor})` : ""} (${productUrl})`);
  const { intro: descIntro, bullets: descBullets } = parseDescription(product.description);
  const descCanCollapse = descBullets.length > 0 || product.description.length > 100;

  const handleAddToCart = () => {
    if (outOfStock) return;
    addItem({ productId: product._id || product.id, name: product.name, price: product.price, image: product.images[0], quantity, color: selectedColor, stock: product.stock });
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-6 sm:py-12">
        <div className="mb-6 sm:mb-8">
          <Link href="/products" className="text-[11px] sm:text-xs tracking-[0.15em] uppercase text-luxury-taupe active:text-luxury-gold transition-colors">&larr; Back</Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 xl:gap-20">
          <div>
            <div className="relative overflow-hidden aspect-[3/4] mb-3 sm:mb-4 group">
              {product.images[selectedImage] && (
                <button onClick={() => setZoomOpen(true)} className="absolute inset-0 w-full h-full" aria-label="Zoom in on image">
                  <Image src={product.images[selectedImage]} alt={product.name} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" priority />
                </button>
              )}
              {/* Always visible (not hover-gated) — this is the touch substitute for
                  inspecting fabric/stitching close-up, the #1 online fashion anxiety. */}
              <div className="absolute bottom-3 right-3 z-10 pointer-events-none w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-md">
                <ZoomIn size={15} className="text-luxury-black" />
              </div>
              <button onClick={() => setSelectedImage(prev => prev === 0 ? product.images.length - 1 : prev - 1)} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10"><ChevronLeft size={16} /></button>
              <button onClick={() => setSelectedImage(prev => prev === product.images.length - 1 ? 0 : prev + 1)} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10"><ChevronRight size={16} /></button>
            </div>

            {/* Horizontally-scrollable single row — a 5th+ thumbnail scrolls into
                view instead of wrapping to a new line and stacking below. */}
            <div className="flex gap-2 sm:gap-3 overflow-x-auto hide-scrollbar snap-x snap-mandatory pb-1">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)} className={`relative w-[22%] sm:w-[92px] aspect-square overflow-hidden border-2 shrink-0 snap-start transition-colors ${selectedImage === i ? "border-luxury-gold" : "border-transparent active:border-luxury-sand"}`}>
                  <Image src={img} alt="" fill sizes="120px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <p className="text-[10px] sm:text-xs tracking-[0.15em] uppercase text-luxury-gold mb-2 sm:mb-3">{product.category}</p>
              <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-luxury-black mb-3 sm:mb-4 leading-[1.1]">{product.name}</h1>

              <div className="flex items-baseline gap-3 sm:gap-4 mb-4 sm:mb-6">
                <span className="text-2xl sm:text-3xl font-medium text-luxury-black">&#8377;{product.price.toLocaleString("en-IN")}</span>
                {product.compareAtPrice && (<><span className="text-lg sm:text-xl text-luxury-taupe line-through">&#8377;{product.compareAtPrice.toLocaleString("en-IN")}</span><span className="text-[11px] sm:text-xs bg-luxury-sage/10 text-luxury-sage px-2 py-1 font-medium">Save &#8377;{((product.compareAtPrice - product.price) || 0).toLocaleString("en-IN")}</span></>)}
              </div>

              {/* Trust micro-row: the two facts that remove the most doubt, right where she decides */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-6 sm:mb-8 text-[13px] text-luxury-black">
                <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-luxury-sage" strokeWidth={2.5} /> Pay at your door</span>
                <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-luxury-sage" strokeWidth={2.5} /> Delivery today/tomorrow in Srinagar</span>
              </div>

              <div className="mb-6 sm:mb-8">
                <p className={`text-[14px] sm:text-sm text-luxury-taupe leading-relaxed ${!descExpanded ? "line-clamp-2" : ""}`}>{descIntro}</p>
                {descExpanded && descBullets.length > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {descBullets.map((bullet, i) => (
                      <li key={i} className="text-[14px] sm:text-sm text-luxury-taupe leading-relaxed flex gap-2">
                        <span className="text-luxury-gold shrink-0">&bull;</span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {descCanCollapse && (
                  <button onClick={() => setDescExpanded((e) => !e)} className="text-[13px] font-medium text-luxury-black underline underline-offset-2 mt-2">
                    {descExpanded ? "See less" : "See more"}
                  </button>
                )}
              </div>

              {product.colors && product.colors.length > 0 && (
                <div className="mb-2 sm:mb-2.5">
                  <h3 className="text-[10px] sm:text-xs tracking-[0.15em] uppercase font-medium text-luxury-black mb-2 sm:mb-3">Color: {selectedColor}</h3>
                  <div className="flex gap-2 sm:gap-3">
                    {product.colors.map((c) => (
                      <button key={c} onClick={() => setSelectedColor(c)} className={`px-3 sm:px-4 py-2 text-[11px] sm:text-xs border transition-colors ${selectedColor === c ? "border-luxury-black bg-luxury-black text-white" : "border-luxury-sand text-luxury-taupe active:border-luxury-black"}`}>{c}</button>
                    ))}
                  </div>
                </div>
              )}
              {lowStock && <p className="text-[13px] text-luxury-terracotta font-medium mb-5 sm:mb-6">Only {product.stock} left</p>}

              <div className="mb-6 sm:mb-8">
                <h3 className="text-[10px] sm:text-xs tracking-[0.15em] uppercase font-medium text-luxury-black mb-2 sm:mb-3">Quantity</h3>
                <div className="flex items-center border border-luxury-sand w-fit">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 sm:px-4 py-2.5 sm:py-3 active:bg-luxury-beige transition-colors"><Minus size={13} /></button>
                  <span className="px-4 sm:px-6 py-2.5 sm:py-3 text-sm font-medium border-x border-luxury-sand min-w-[44px] text-center">{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="px-3 sm:px-4 py-2.5 sm:py-3 active:bg-luxury-beige transition-colors"><Plus size={13} /></button>
                </div>
              </div>

              {/* Desktop/tablet only — mobile's always-visible sticky bar below
                  carries the same three actions, so showing both here would
                  duplicate the CTA on a small screen. Terracotta stays the one
                  filled action color; WhatsApp is a secondary outline next to it. */}
              <div className="hidden lg:flex gap-3 sm:gap-4 mb-3">
                <FavouriteHeart productId={product._id || product.id} size={18} className="w-12 h-12 shrink-0 rounded-full border border-luxury-sand flex items-center justify-center" />
                {outOfStock ? (
                  <a
                    href={whatsappUrl(`Hi! Is "${product.name}" available? I'd like to order it.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackWhatsAppOrderClick(product.name)}
                    className="btn-luxury bg-luxury-wa-green text-white flex items-center justify-center gap-2"
                  >
                    <MessageCircle size={15} /> Sold Out — Message Us on WhatsApp
                  </a>
                ) : (
                  <>
                    <a
                      href={waOrderHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackWhatsAppOrderClick(product.name)}
                      className="btn-luxury-outline border-luxury-wa-green text-luxury-wa-green flex items-center justify-center gap-2"
                    >
                      <MessageCircle size={15} /> Order on WhatsApp
                    </a>
                    <button onClick={handleAddToCart} className="btn-luxury flex items-center justify-center gap-2"><ShoppingBag size={15} /> Add to My Bag</button>
                  </>
                )}
              </div>

              {/* Objection killer directly under the commitment buttons */}
              <p className="hidden lg:block text-[12px] text-luxury-taupe mb-8 sm:mb-10">Free delivery in Srinagar over &#8377;999.</p>

              <div className="border-t border-luxury-sand pt-6 sm:pt-8 grid grid-cols-3 gap-3 sm:gap-4">
                {[{ icon: Truck, t: "Free Delivery", d: "On orders ₹999+" }, { icon: Wallet, t: "Pay at Your Door", d: "Cash or UPI on delivery" }, { icon: MapPin, t: "Srinagar Local", d: "Visit our Lalbazar shop" }].map((item) => (
                  <div key={item.t} className="flex flex-col items-center text-center gap-1.5">
                    <item.icon size={18} className="text-luxury-gold" strokeWidth={1.5} />
                    <p className="text-[10px] sm:text-xs font-medium text-luxury-black">{item.t}</p>
                    <p className="text-[9px] sm:text-xs text-luxury-taupe">{item.d}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-luxury-sand pt-6 sm:pt-8 mt-6 sm:mt-8">
                <h3 className="text-[10px] sm:text-xs tracking-[0.15em] uppercase font-medium text-luxury-black mb-3 sm:mb-4">Details</h3>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 text-[13px] sm:text-sm">
                  <div><span className="text-luxury-taupe">Material</span><p className="text-luxury-black mt-0.5">{product.material}</p></div>
                  <div><span className="text-luxury-taupe">Dimensions</span><p className="text-luxury-black mt-0.5">{product.dimensions}</p></div>
                  <div><span className="text-luxury-taupe">Weight</span><p className="text-luxury-black mt-0.5">{product.weight}</p></div>
                  <div><span className="text-luxury-taupe">Stock</span><p className={`mt-0.5 ${product.stock > 0 ? "text-luxury-sage" : "text-red-600"}`}>{product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}</p></div>
                </div>
              </div>

              {crossSell.length > 0 && (
                <div className="border-t border-luxury-sand pt-6 sm:pt-8 mt-6 sm:mt-8">
                  <h3 className="text-[10px] sm:text-xs tracking-[0.15em] uppercase font-medium text-luxury-black mb-3 sm:mb-4">Pairs Well With</h3>
                  <div className="grid grid-cols-3 gap-3 sm:gap-4">
                    {crossSell.map((item) => (
                      <Link key={item._id || item.id} href={`/products/${item.slug}`} className="group/cross">
                        <div className="relative aspect-square overflow-hidden mb-2 bg-luxury-beige">
                          {item.images?.[0] && <Image src={item.images[0]} alt={item.name} fill sizes="150px" className="object-cover transition-transform duration-500 group-hover/cross:scale-105" />}
                        </div>
                        <p className="text-[11px] sm:text-[12px] text-luxury-black leading-tight line-clamp-2">{item.name}</p>
                        <p className="text-[11px] sm:text-[12px] text-luxury-taupe mt-0.5">&#8377;{item.price.toLocaleString("en-IN")}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Sticky mobile CTA bar — the primary action must never scroll away on
          mobile, and on mobile it's the ONLY CTA surface (the inline row above
          is desktop-only). Order per spec: [♡] [WhatsApp outline] [Add to My Bag terracotta]. */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-luxury-sand px-3 py-2.5 flex items-center gap-1.5 safe-bottom">
        <div className="shrink-0 mr-0.5">
          <p className="text-[14px] font-medium text-luxury-black leading-none whitespace-nowrap">&#8377;{product.price.toLocaleString("en-IN")}</p>
          <p className="text-[9px] text-luxury-taupe mt-0.5 whitespace-nowrap">Pay at door</p>
        </div>
        <FavouriteHeart productId={product._id || product.id} size={17} className="w-11 h-11 shrink-0 rounded-full border border-luxury-sand flex items-center justify-center" />
        {outOfStock ? (
          <a href={waOrderHref} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppOrderClick(product.name)} className="btn-luxury bg-luxury-wa-green text-white flex-1 flex items-center justify-center gap-1.5 py-3 px-2 text-[14px] whitespace-nowrap">
            <MessageCircle size={15} /> Message Us
          </a>
        ) : (
          <>
            <a href={waOrderHref} target="_blank" rel="noopener noreferrer" onClick={() => trackWhatsAppOrderClick(product.name)} className="w-11 h-11 shrink-0 border border-luxury-wa-green text-luxury-wa-green rounded-xl flex items-center justify-center" aria-label="Order on WhatsApp">
              <MessageCircle size={18} />
            </a>
            <button onClick={handleAddToCart} className="btn-luxury flex-1 flex items-center justify-center py-3 px-2 text-[14px] whitespace-nowrap">Add to My Bag</button>
          </>
        )}
      </div>
      <div className="lg:hidden h-16" />

      {/* Full-screen zoom. Double-tap toggles 2x; while zoomed the image
          overflows a scrollable container, so native touch/scroll panning
          moves you around it — not a hand-rolled two-finger pinch gesture,
          but it delivers the same job: let her see the stitching up close. */}
      <AnimatePresence>
        {zoomOpen && product.images[selectedImage] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col"
          >
            <div className="flex items-center justify-between p-4 shrink-0">
              <p className="text-white/60 text-[12px]">{imgZoomed ? "Double-tap to zoom out" : "Double-tap to zoom in"}</p>
              <button onClick={() => { setZoomOpen(false); setImgZoomed(false); }} className="w-9 h-9 flex items-center justify-center text-white" aria-label="Close">
                <X size={22} />
              </button>
            </div>
            <div className={`flex-1 ${imgZoomed ? "overflow-auto" : "overflow-hidden"} flex items-center justify-center`}>
              <div
                onClick={handleImageTap}
                className={`relative shrink-0 transition-[width,height] duration-300 ${imgZoomed ? "w-[200%] h-[200%]" : "w-full h-full"}`}
              >
                <Image src={product.images[selectedImage]} alt={product.name} fill sizes="100vw" className="object-contain" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
