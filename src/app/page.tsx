import Link from "next/link";

import { ProductCard } from "./product-card";
import { getCart } from "@/lib/cart";
import { CATEGORIES, PRODUCTS, productById, type Product } from "@/lib/products";

export const dynamic = "force-dynamic";

// The promo cards along the top (all made up).
const DEALS = [
  { title: "Deals under $50", line: "Free delivery · Easy returns", bg: "#0f766e", emojis: "🔌🥤☕️🧸", href: "/?deals=1" },
  { title: "Smart home from $19", line: "Plugs, lamps & more", bg: "#c2410c", emojis: "🔌💡🔊", href: "/?cat=Home" },
  { title: "Winter sale", line: "Hoodies & sneakers up to 30% off", bg: "#7c2d12", emojis: "🧥👟", href: "/?cat=Fashion" },
  { title: "No OTP at the door", line: "Deliver with Dvaari: left safely, even when you're out", bg: "#1e3a8a", emojis: "🚪📦✅", href: "/account" },
  { title: "Kitchen from $21", line: "Pans, blenders, mugs", bg: "#9f1239", emojis: "🍳🥤☕️", href: "/?cat=Kitchen" },
];

// The 2x2 category boxes.
const BOXES: { title: string; ids: string[]; link: string; href: string }[] = [
  { title: "Top picks in Electronics", ids: ["headphones", "watch", "speaker", "camera"], link: "See more", href: "/?cat=Electronics" },
  { title: "Up to 35% off on Fashion", ids: ["hoodie", "sneakers", "backpack", "watch"], link: "Shop the sale", href: "/?cat=Fashion" },
  { title: "Winter essentials", ids: ["mix", "vitamins", "mug", "blender"], link: "See all", href: "/?cat=Health" },
  { title: "Home & kitchen upgrades", ids: ["lamp", "plug", "cookware", "blocks"], link: "Explore", href: "/?cat=Home" },
];

export default async function Shop({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string; deals?: string }> }) {
  const { q = "", cat = "", deals } = await searchParams;
  const query = q.trim().toLowerCase();
  const category = CATEGORIES.find((c) => c === cat);
  const inCart = Object.fromEntries((await getCart()).map((line) => [line.product.id, line.qty]));

  if (query || category || deals) {
    const results = PRODUCTS.filter((product) =>
      (!category || product.category === category) &&
      (!deals || product.price < 50) &&
      (!query || `${product.name} ${product.blurb} ${product.category}`.toLowerCase().includes(query)));
    const what = [deals ? "Deals under $50" : "", category || "", query ? `"${q.trim()}"` : ""].filter(Boolean).join(" · ");
    return (
      <div className="page">
        <div className="results-bar">{results.length} result{results.length === 1 ? "" : "s"} for <b>{what}</b> · <Link href="/">Clear</Link></div>
        {results.length ? <div className="pgrid">{results.map((product) => <ProductCard key={product.id} product={product} qty={inCart[product.id]} />)}</div>
          : <div className="box"><b>No results.</b><p className="hint">Try another word, or <Link href="/">browse everything</Link>.</p></div>}
      </div>
    );
  }

  return (
    <div className="home">
      <div className="deals">
        {DEALS.map((deal) => (
          <Link key={deal.title} href={deal.href} className="deal" style={{ background: deal.bg }}>
            <b>{deal.title}</b>
            <span>{deal.line}</span>
            <div className="deal-art">{deal.emojis}</div>
            <small>DemoMart · made-up offer</small>
          </Link>
        ))}
      </div>

      <div className="boxes">
        {BOXES.map((box) => (
          <div key={box.title} className="box">
            <h3>{box.title}</h3>
            <div className="quad">
              {box.ids.map((id, i) => {
                const product = productById(id) as Product;
                return (
                  <Link key={`${id}-${i}`} href={`/?q=${encodeURIComponent(product.name)}`}>
                    <div className="qimg" style={{ background: product.tint }}>{product.emoji}</div>
                    <span>{product.name}</span>
                  </Link>
                );
              })}
            </div>
            <Link href={box.href} className="more">{box.link}</Link>
          </div>
        ))}
      </div>

      <div className="box wide">
        <h3>Today&apos;s picks · choose <span className="dv-word">Deliver with Dvaari</span> at checkout</h3>
        <div className="pgrid">{PRODUCTS.map((product) => <ProductCard key={product.id} product={product} qty={inCart[product.id]} />)}</div>
      </div>
    </div>
  );
}
