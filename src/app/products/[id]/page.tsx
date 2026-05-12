"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, ShoppingBag, Minus, Plus, Star, ChevronLeft, ChevronRight, Truck, Shield, RefreshCw } from "lucide-react";
import { useCartStore, useWishlistStore } from "@/lib/store";

interface Product {
  _id: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  description: string;
  images: string[];
  category: string;
  slug: string;
  material: string;
  dimensions: string;
  weight: string;
  color: string;
  colors: string[];
  stock: number;
  rating: number;
  reviewCount: number;
}

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [isZoomed, setIsZoomed] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const wishlistItems = useWishlistStore((s) => s.items);
  const isInWishlist = product ? wishlistItems.includes(product._id) : false;

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products/${slug}`)
      .then((res) => res.json())
      .then((data) => {
        setProduct(data.product || data);
        setLoading(false);
      })
      .catch(() => {
        setProduct({
          _id: "1", name: "The Signature Tote", price: 24900, compareAtPrice: 29900,
          description: "A masterpiece of Italian craftsmanship, the Signature Tote embodies effortless elegance. Crafted from the finest full-grain leather, each bag is meticulously hand-stitched by master artisans in Florence. The spacious interior is lined with sumptuous suede, while the signature gold-toned hardware adds a touch of refined luxury. Designed for the modern woman who demands both style and functionality, this tote transitions seamlessly from boardroom to evening soirée.",
          images: [
            "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80",
            "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80",
            "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80",
            "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80",
          ],
          category: "Tote Bags", slug: "signature-tote", material: "Full-grain Italian Leather",
          dimensions: "35cm x 28cm x 15cm", weight: "0.8 kg", color: "Noir",
          colors: ["Noir", "Cognac", "Ivory"], stock: 10, rating: 4.8, reviewCount: 156,
        });
        setLoading(false);
      });
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-luxury-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-serif text-3xl text-luxury-black mb-4">Product Not Found</h1>
          <Link href="/products" className="text-luxury-gold hover:underline">Back to Collection</Link>
        </div>
      </div>
    );
  }

  const handleAddToCart = () => {
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      quantity,
      size: selectedSize || undefined,
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1440px] mx-auto px-8 py-12">
        <div className="mb-8">
          <Link href="/products" className="text-xs tracking-[0.15em] uppercase text-luxury-taupe hover:text-luxury-gold transition-colors">
            &larr; Back to Collection
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          <div>
            <div className="relative overflow-hidden aspect-[3/4] mb-4 group">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover cursor-crosshair"
                onMouseMove={(e) => {
                  if (!isZoomed) return;
                }}
              />
              <button
                onClick={() => setSelectedImage((prev) => (prev === 0 ? product.images.length - 1 : prev - 1))}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => setSelectedImage((prev) => (prev === product.images.length - 1 ? 0 : prev + 1))}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`aspect-square overflow-hidden border-2 transition-colors ${
                    selectedImage === index ? "border-luxury-gold" : "border-transparent hover:border-luxury-sand"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-xs tracking-[0.15em] uppercase text-luxury-gold mb-3">{product.category}</p>
              <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl text-luxury-black mb-4 leading-tight">{product.name}</h1>

              <div className="flex items-center gap-2 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} fill={i < Math.round(product.rating) ? "#c9a96e" : "none"} className={i < Math.round(product.rating) ? "text-luxury-gold" : "text-luxury-sand"} />
                ))}
                <span className="text-sm text-luxury-taupe ml-2">{product.rating} ({product.reviewCount} reviews)</span>
              </div>

              <div className="flex items-baseline gap-4 mb-8">
                <span className="text-3xl font-medium text-luxury-black">&#8377;{product.price.toLocaleString("en-IN")}</span>
                {product.compareAtPrice && (
                  <>
                    <span className="text-xl text-luxury-taupe line-through">&#8377;{product.compareAtPrice.toLocaleString("en-IN")}</span>
                    <span className="text-xs bg-red-50 text-red-600 px-2 py-1 font-medium">
                      Save &#8377;{((product.compareAtPrice - product.price) || 0).toLocaleString("en-IN")}
                    </span>
                  </>
                )}
              </div>

              <p className="text-luxury-taupe leading-relaxed mb-8 text-sm">{product.description}</p>

              {product.colors && product.colors.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xs tracking-[0.15em] uppercase font-medium text-luxury-black mb-3">Color: {product.color}</h3>
                  <div className="flex gap-3">
                    {product.colors.map((c) => (
                      <button
                        key={c}
                        className={`px-4 py-2 text-xs border transition-colors ${
                          product.color === c ? "border-luxury-black bg-luxury-black text-white" : "border-luxury-sand text-luxury-taupe hover:border-luxury-black"
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-8">
                <h3 className="text-xs tracking-[0.15em] uppercase font-medium text-luxury-black mb-3">Quantity</h3>
                <div className="flex items-center border border-luxury-sand w-fit">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-3 hover:bg-luxury-beige transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="px-6 py-3 text-sm font-medium border-x border-luxury-sand min-w-[50px] text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-4 py-3 hover:bg-luxury-beige transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mb-10">
                <button onClick={handleAddToCart} className="btn-luxury flex items-center gap-3">
                  <ShoppingBag size={16} /> Add to Cart
                </button>
                <button
                  onClick={() => {
                    const ws = useWishlistStore.getState();
                    isInWishlist ? ws.removeItem(product._id) : ws.addItem(product._id);
                  }}
                  className={`btn-luxury-outline flex items-center gap-3 ${isInWishlist ? "border-luxury-gold text-luxury-gold" : ""}`}
                >
                  <Heart size={16} fill={isInWishlist ? "#c9a96e" : "none"} />
                  {isInWishlist ? "Saved" : "Add to Wishlist"}
                </button>
              </div>

              <div className="border-t border-luxury-sand pt-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                  { icon: Truck, title: "Free Shipping", desc: "On orders above ₹10,000" },
                  { icon: Shield, title: "2 Year Warranty", desc: "Premium protection" },
                  { icon: RefreshCw, title: "Easy Returns", desc: "15-day return policy" },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <item.icon size={20} className="text-luxury-gold mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-luxury-black">{item.title}</p>
                      <p className="text-xs text-luxury-taupe mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-luxury-sand pt-8 mt-8">
                <h3 className="text-xs tracking-[0.15em] uppercase font-medium text-luxury-black mb-4">Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-luxury-taupe">Material</span>
                    <p className="text-luxury-black mt-1">{product.material}</p>
                  </div>
                  <div>
                    <span className="text-luxury-taupe">Dimensions</span>
                    <p className="text-luxury-black mt-1">{product.dimensions}</p>
                  </div>
                  <div>
                    <span className="text-luxury-taupe">Weight</span>
                    <p className="text-luxury-black mt-1">{product.weight}</p>
                  </div>
                  <div>
                    <span className="text-luxury-taupe">Availability</span>
                    <p className={`mt-1 ${product.stock > 0 ? "text-green-700" : "text-red-600"}`}>
                      {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
