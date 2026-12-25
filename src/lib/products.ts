// DemoMart's made-up catalogue (demo only). Products, brands and prices are invented.
export type Product = {
  id: string; name: string; price: number; mrp?: number; emoji: string; tint: string; blurb: string;
  category: string; rating?: number; reviews?: number;
};

export const CATEGORIES = ["Electronics", "Home", "Kitchen", "Fashion", "Health", "Toys"] as const;

export const PRODUCTS: Product[] = [
  { id: "headphones", name: "Wireless Headphones", price: 129, mrp: 179, emoji: "🎧", tint: "#E8F0FE", blurb: "Noise cancelling, 30-hour battery", category: "Electronics", rating: 4.5, reviews: 2381 },
  { id: "watch", name: "Smartwatch", price: 199, mrp: 249, emoji: "⌚️", tint: "#FDF2E9", blurb: "Heart rate, GPS, 7-day battery", category: "Electronics", rating: 4.3, reviews: 1204 },
  { id: "speaker", name: "Bluetooth Speaker", price: 59, mrp: 79, emoji: "🔊", tint: "#EAF7EE", blurb: "Waterproof, room-filling sound", category: "Electronics", rating: 4.6, reviews: 5894 },
  { id: "camera", name: "Instant Camera", price: 89, emoji: "📷", tint: "#FBEAF0", blurb: "Prints photos in seconds", category: "Electronics", rating: 4.2, reviews: 812 },
  { id: "lamp", name: "Smart Desk Lamp", price: 45, mrp: 60, emoji: "💡", tint: "#FFF8E1", blurb: "Warm to cool light, app control", category: "Home", rating: 4.4, reviews: 653 },
  { id: "backpack", name: "Travel Backpack", price: 75, emoji: "🎒", tint: "#EEF0F7", blurb: "Laptop sleeve, 30 litres", category: "Fashion", rating: 4.5, reviews: 1532 },
  { id: "plug", name: "Smart Plug (2-pack)", price: 19, mrp: 29, emoji: "🔌", tint: "#EAF4FB", blurb: "Voice and app control, timers", category: "Home", rating: 4.4, reviews: 3120 },
  { id: "blender", name: "Personal Blender", price: 39, mrp: 55, emoji: "🥤", tint: "#F1F8E9", blurb: "Blend and go, 2 travel cups", category: "Kitchen", rating: 4.1, reviews: 977 },
  { id: "cookware", name: "Non-stick Pan Set", price: 64, mrp: 99, emoji: "🍳", tint: "#FFF3E0", blurb: "3 pans, dishwasher safe", category: "Kitchen", rating: 4.3, reviews: 1410 },
  { id: "hoodie", name: "Fleece Hoodie", price: 34, mrp: 48, emoji: "🧥", tint: "#F3E5F5", blurb: "Soft, warm, 5 colours", category: "Fashion", rating: 4.6, reviews: 2207 },
  { id: "sneakers", name: "Running Sneakers", price: 69, mrp: 95, emoji: "👟", tint: "#E0F2F1", blurb: "Light, cushioned, breathable", category: "Fashion", rating: 4.4, reviews: 1876 },
  { id: "vitamins", name: "Daily Multivitamin", price: 18, emoji: "💊", tint: "#FCE4EC", blurb: "90 tablets, 3-month supply", category: "Health", rating: 4.5, reviews: 4410 },
  { id: "mix", name: "Superfood Health Mix 1kg", price: 22, mrp: 27, emoji: "🥣", tint: "#F1F8E9", blurb: "Plant protein, high fibre, no added sugar", category: "Health", rating: 4.2, reviews: 153 },
  { id: "blocks", name: "Building Blocks (500 pcs)", price: 29, mrp: 39, emoji: "🧱", tint: "#FFFDE7", blurb: "Ages 4+, storage box included", category: "Toys", rating: 4.7, reviews: 2950 },
  { id: "plush", name: "Teddy Bear", price: 16, emoji: "🧸", tint: "#EFEBE9", blurb: "Extra soft, 14 inch", category: "Toys", rating: 4.8, reviews: 1023 },
  { id: "mug", name: "Insulated Travel Mug", price: 21, mrp: 28, emoji: "☕️", tint: "#ECEFF1", blurb: "Hot for 6 hours, leak-proof", category: "Kitchen", rating: 4.5, reviews: 3348 },
];

export const productById = (id: string) => PRODUCTS.find((product) => product.id === id);
export const money = (value: number) => `$${value.toFixed(2)}`;
export const off = (product: Product) => (product.mrp ? Math.round((1 - product.price / product.mrp) * 100) : 0);

/** Free delivery over this subtotal (shown as the cart's progress bar). */
export const FREE_DELIVERY_AT = 35;
