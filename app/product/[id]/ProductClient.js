"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import { useParams }
from "next/navigation";

import Image from "next/image";

import { addToCart }
from "../../../lib/cart";

import toast from "react-hot-toast";
import ProductCard from "../../../components/ProductCard";
import Bottle3D from "../../../components/Bottle3D";
import { baseName, lookOf } from "../../../lib/scentWorlds";

export default function ProductClient({
  productId,
  initialProduct = null,
  initialRelated = [],
  reviewsSection = null,
}) {

  const [show3d, setShow3d] = useState(false);

  const [product, setProduct] =
    useState(initialProduct);

  const [relatedProducts,
    setRelatedProducts] =
    useState(initialRelated);

  const [loading, setLoading] =
    useState(!initialProduct);

  const [qty, setQty] =
    useState(1);

  const [activeImage, setActiveImage] =
    useState(0);

  const [galleryProductId, setGalleryProductId] =
    useState(product?._id);

  if (product?._id !== galleryProductId) {

    setGalleryProductId(product?._id);
    setActiveImage(0);

  }

  const galleryImages =
    product?.images?.length
      ? product.images
      : product?.image
      ? [product.image]
      : [];

  /* FETCH PRODUCT (fallback when not server rendered) */
  useEffect(() => {

    if (initialProduct) return;

    async function fetchProduct() {

      try {

        const res =
          await fetch(`/api/products/${productId}`);

        const data =
          await res.json();

        if (data.success) {

          setProduct(
            data.product
          );

        }

      } catch (error) {

        console.log(error);

      } finally {

        setLoading(false);

      }

    }

    fetchProduct();

  }, [productId, initialProduct]);

         /* FETCH RELATED PRODUCTS (fallback when not server-rendered) */
          useEffect(() => {

            if (initialRelated.length > 0) return;

            async function fetchProducts() {

              try {

                const res =
                  await fetch("/api/products");

                const data =
                  await res.json();

                if (data.success && product) {

                  let related =
                    data.products.filter(
                      (p) =>
                        p._id !== product._id &&
                        (
                          p.category === product.category ||
                          p.genderCategory === product.genderCategory
                        )
                    );

                  // If less than 8 products found
                  if (related.length < 8) {

                    const extra =
                      data.products.filter(
                        (p) =>
                          p._id !== product._id &&
                          !related.some(
                            (r) => r._id === p._id
                          )
                      );

                    related = [
                      ...related,
                      ...extra,
                    ];

                  }

                  // Randomize
                  related.sort(
                    () => Math.random() - 0.5
                  );

                  setRelatedProducts(
                    related.slice(0, 8)
                  );

                }

              } catch (error) {

                console.log(error);

              }

            }

            fetchProducts();

          }, [product, initialRelated.length]);

  /* LOADING */
  if (loading) {

    return (

      <div className="min-h-[50vh] bg-black text-white flex items-center justify-center text-3xl font-bold">

        Loading...

      </div>

    );

  }

  /* NOT FOUND */
  if (!product) {

    return (

      <div className="min-h-[50vh] bg-black text-white flex items-center justify-center text-3xl font-bold">

        Product not found

      </div>

    );

  }

  const has3d = product.category === "Perfumes" && /50\s*ml/i.test(product.name);

  /* the fragrance's own colours, as on the homepage */
  const look = lookOf(product.name);

  return (

    <div className="min-h-[50vh] bg-black text-white overflow-hidden">

      {/* HERO */}
      <section
        className="page-stage relative px-4 py-6 md:px-6 md:py-7"
        style={{ "--glow": look.glow, "--deep": look.deep }}
      >

        <div className="relative grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-6 lg:gap-8 items-stretch max-w-7xl mx-auto">

          {/* PRODUCT IMAGE CAROUSEL (fills to match details height) */}
          <div className="bg-white/5 border border-white/10 rounded-[36px] backdrop-blur-xl p-4 md:p-6 relative overflow-hidden flex flex-col gap-4">

            <div className="relative flex-1 bg-black/40 rounded-[28px] overflow-hidden min-h-[380px] md:min-h-[460px]">

              <Image
                src={galleryImages[activeImage] || product.image}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                preload={activeImage === 0}
                className="object-cover transition-transform duration-700 hover:scale-105"
              />

              <span className="absolute top-4 left-4 bg-black text-white text-xs px-4 py-2 rounded-full z-10 border border-white/10">

                {product.tag}

              </span>

              <span className="absolute top-4 right-4 bg-gold text-black text-xs font-semibold px-4 py-2 rounded-full z-10">

                {product.badge}

              </span>

              {/* the 50ml bottle can be turned in 3D */}
              {show3d && (
                <div
                  className="theme-dark absolute inset-0 z-20"
                  style={{ background: `radial-gradient(ellipse 80% 70% at 50% 45%, ${look.glow}, ${look.deep})` }}
                >
                  <Bottle3D name={baseName(product.name)} juice={look.juice} image={product.image} onDark />
                </div>
              )}

              {has3d && (
                <button
                  type="button"
                  onClick={() => setShow3d((on) => !on)}
                  className="absolute bottom-4 right-4 z-30 px-5 py-2.5 rounded-full bg-white text-[#16120b] shadow-xl hover:bg-[#f0d168] transition-colors"
                >
                  {show3d ? "Back to photo" : "View in 3D"}
                </button>
              )}

              {galleryImages.length > 1 && (

                <>

                  <button
                    type="button"
                    onClick={() =>
                      setActiveImage((i) =>
                        (i - 1 + galleryImages.length) %
                        galleryImages.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 bg-black/60 hover:bg-black text-white w-10 h-10 rounded-full flex items-center justify-center transition"
                    aria-label="Previous image"
                  >

                    ‹

                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActiveImage((i) =>
                        (i + 1) % galleryImages.length
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 bg-black/60 hover:bg-black text-white w-10 h-10 rounded-full flex items-center justify-center transition"
                    aria-label="Next image"
                  >

                    ›

                  </button>

                </>

              )}

            </div>

            {galleryImages.length > 1 && (

              <div className="flex gap-3 overflow-x-auto">

                {galleryImages.map((img, index) => (

                  <button
                    key={img + index}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={`relative shrink-0 w-16 h-16 rounded-xl overflow-hidden border transition ${
                      activeImage === index
                        ? "border-gold"
                        : "border-white/10 opacity-70 hover:opacity-100"
                    }`}
                  >

                    <Image
                      src={img}
                      alt={`${product.name} ${index + 1}`}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />

                  </button>

                ))}

              </div>

            )}

          </div>

          {/* PRODUCT DETAILS */}
          <div className="bg-white/5 border border-white/10 rounded-[28px] backdrop-blur-xl p-4 md:p-5">

            <p className="uppercase tracking-[4px] text-gold text-[10px] mb-3">

              ANAMYST Luxury Collection

            </p>

            <h1 className="text-4xl md:text-5xl font-bold mb-4">

              {product.name}

            </h1>

            <p className="text-gray-400 text-sm mb-4">

              Premium Luxury Fragrance Collection

            </p>

            {/* RATING */}
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">

              {/* jumps to the reviews section below */}
              {product.reviews > 0 ? (

                <a href="#reviews" className="flex items-center gap-3">

                  <span className="text-gold text-lg">

                    {"★".repeat(Math.round(product.rating))}
                    {"☆".repeat(5 - Math.round(product.rating))}

                  </span>

                  <span className="text-gray-400 text-sm">

                    {product.rating} ({product.reviews}{" "}
                    {product.reviews === 1 ? "review" : "reviews"})

                  </span>

                </a>

              ) : (

                <a
                  href="#reviews"
                  className="text-gray-400 text-sm hover:text-gold transition"
                >
                  No reviews yet
                </a>

              )}

              {typeof product.stock === "number" && product.stock <= 0 ? (

                <span className="text-red-400 font-semibold">

                  Out of Stock

                </span>

              ) : (

                <span className="text-green-400 font-semibold">

                  In Stock

                </span>

              )}

            </div>

            {/* DESCRIPTION */}
            <p className="text-gray-300 text-sm leading-6 mb-5">

              {product.description}

            </p>

            {/* NOTES */}
            <div className="flex flex-wrap gap-2 mb-5">

              {product.notesTags?.map(
                (note, index) => (

                  <span
                    key={index}
                    className="bg-black text-gold border border-gold/20 px-3 py-1 rounded-full text-xs font-medium"
                  >

                    {note}

                  </span>

                )
              )}

            </div>
            {/* FRAGRANCE PROFILE */}

          <div
            className="mb-4"
            hidden={
              ![
                product.topNotes, product.heartNotes, product.baseNotes,
                product.longevity, product.projection, product.occasion,
                product.season,
              ].some(Boolean)
            }
          >

            <h2 className="text-lg font-semibold text-white mb-2">
              Fragrance Profile
            </h2>

            <div className="grid grid-cols-2 gap-2">

              {[
                { label: "Top Notes", value: product.topNotes },
                { label: "Heart Notes", value: product.heartNotes },
                { label: "Base Notes", value: product.baseNotes },
                { label: "Longevity", value: product.longevity },
                { label: "Projection", value: product.projection },
                { label: "Occasion", value: product.occasion },
                { label: "Season", value: product.season },
              ]
                .filter((item) => item.value)
                .map((item, index) => (
                  <div
                    key={index}
                    className="bg-black/30 border border-gold/15 rounded-xl px-3 py-2 hover:border-gold/40 transition-all duration-300"
                  >
                    <p className="text-gold text-[9px] uppercase tracking-[1.5px] mb-0.5">
                      {item.label}
                    </p>

                    <p className="text-white text-xs leading-5">
                      {item.value}
                    </p>
                  </div>
                ))}

            </div>

          </div>
            {/* PRICE */}
            <div className="flex items-center justify-between flex-wrap gap-2 mb-5">

              <div className="flex items-center gap-4 flex-wrap">

                <span className="text-3xl font-bold text-white">

                  ₹{product.price}

                </span>

                {product.oldPrice > product.price && (

                  <span className="text-lg text-gray-500 line-through">

                    ₹{product.oldPrice}

                  </span>

                )}

              </div>

              {product.oldPrice > product.price && (

                <span className="text-green-400 font-semibold text-sm">

                  Save ₹{product.oldPrice - product.price}

                </span>

              )}

            </div>

            {/* SHIPPING */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 mb-4">

          <div className="border border-white/10 rounded-xl py-2 text-center text-xs text-gray-300">
            🚚 Shipping all over India
          </div>

          <div className="border border-white/10 rounded-xl py-2 text-center text-xs text-gray-300">
            🔒 Secure Checkout
          </div>

          <div className="border border-white/10 rounded-xl py-2 text-center text-xs text-gray-300">
            💯 Authentic
          </div>

        </div>

            {/* QUANTITY */}
            <div className="flex items-center justify-between flex-wrap gap-2 mb-5">

              <div className="flex items-center border border-white/10 rounded-2xl overflow-hidden bg-black">

                <button
                  onClick={() =>
                    setQty(
                      qty > 1
                        ? qty - 1
                        : 1
                    )
                  }
                  className="w-12 h-12 flex items-center justify-center text-white text-xl font-bold hover:bg-gold hover:text-black transition"
                >

                  -

                </button>

                <span className="w-12 text-center text-white font-semibold text-lg">

                  {qty}

                </span>

                <button
                  onClick={() =>
                    setQty(qty + 1)
                  }
                  className="w-12 h-12 flex items-center justify-center text-white text-xl font-bold hover:bg-gold hover:text-black transition"
                >

                  +

                </button>

              </div>

              <span className="text-gray-400 font-medium">

                Quantity

              </span>

            </div>

            {/* BUTTONS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <button
                onClick={() => {

                  for (
                    let i = 0;
                    i < qty;
                    i++
                  ) {

                    addToCart(product);

                  }

                  toast.success(
                    "Added to cart"
                  );

                }}
                className="w-full bg-gold text-black py-3 rounded-xl text-base font-semibold hover:opacity-90 transition duration-300"
              >

                Add to Cart

              </button>

              <button
                onClick={() => {

                  addToCart(product);

                  window.location.href =
                    "/checkout";

                }}
                className="w-full border border-gold text-gold py-3 rounded-xl text-base font-semibold hover:bg-gold hover:text-black transition duration-300"
              >

                Buy Now

              </button>

            </div>

          </div>

        </div>

      </section>

      {reviewsSection}

      {/* RELATED PRODUCTS */}
      <section className="px-6 py-9">

        <div className="max-w-7xl mx-auto">

          <h2 className="text-4xl font-bold mb-6 text-center">
            Discover More Fragrances
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-9 md:gap-6">

            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}

          </div>

        </div>

      </section>

    </div>

  );

}