export type Audience = "All" | "Women" | "Men" | "Children";

export type Category =
  | "All"
  | "Dresses"
  | "Shoes"
  | "Outerwear"
  | "Tailoring"
  | "Knitwear"
  | "Accessories";

export interface ProductColor {
  name: string;
  hex: string;
  filterCss?: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  audience: Exclude<Audience, "All">;
  category: Exclude<Category, "All">;
  price: number;
  badge?: "NEW" | "SIGNATURE" | "LIMITED";
  description: string;
  fabric: string;
  care: string;
  sizes: string[];
  colors: ProductColor[];
  image: string;
}

export const AUDIENCES: Audience[] = ["All", "Women", "Men", "Children"];

export const CATEGORIES: Category[] = [
  "All",
  "Dresses",
  "Shoes",
  "Outerwear",
  "Tailoring",
  "Knitwear",
  "Accessories",
];

const DRESS_COLORS: ProductColor[] = [
  { name: "Original", hex: "#1A1410", filterCss: "none" },
  {
    name: "Terracotta",
    hex: "#B85332",
    filterCss: "sepia(0.85) hue-rotate(-32deg) saturate(2.4) brightness(0.95)",
  },
  {
    name: "Emerald",
    hex: "#064E3B",
    filterCss: "sepia(0.85) hue-rotate(95deg) saturate(2.1) brightness(0.9)",
  },
  {
    name: "Royal Blue",
    hex: "#1E3A8A",
    filterCss: "sepia(0.85) hue-rotate(175deg) saturate(2.3) brightness(0.95)",
  },
  {
    name: "Gold",
    hex: "#C59B43",
    filterCss: "sepia(0.9) hue-rotate(8deg) saturate(2.2) brightness(1.05)",
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "prod-01",
    slug: "architectural-wool-overcoat",
    sku: "MA-W01-DR",
    name: "Midnight Evening Gown",
    audience: "Women",
    category: "Dresses",
    price: 145,
    badge: "SIGNATURE",
    description:
      "Floor-sweeping evening gown with a structured bodice and flowing skirt, crafted for Lagos galas, weddings, and special evening occasions. Available for single retail or wholesale boutique packs.",
    fabric: "100% Breathable Silk-Blend Crepe",
    care: "Dry clean only. Steam lightly on reverse.",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: DRESS_COLORS,
    image: "/images/photos/womens-dresses-1.jpg",
  },
  {
    id: "prod-02",
    slug: "double-breasted-atelier-blazer",
    sku: "MA-W02-DR",
    name: "Sculpted Corset Midi Dress",
    audience: "Women",
    category: "Dresses",
    price: 135,
    badge: "NEW",
    description:
      "Tailored corset-waist dress with a flared midi skirt. Designed for effortless day-to-night transitions across warm city evenings.",
    fabric: "70% Cotton Sateen, 30% Stretch Blend",
    care: "Dry clean or cold hand wash.",
    sizes: ["XS", "S", "M", "L"],
    colors: DRESS_COLORS,
    image: "/images/photos/womens-dresses-2.jpg",
  },
  {
    id: "prod-03",
    slug: "bias-cut-silk-slip-dress",
    sku: "MA-W03-DR",
    name: "Tailored Noir Flare Dress",
    audience: "Women",
    category: "Dresses",
    price: 125,
    badge: "LIMITED",
    description:
      "Fitted bodice paired with a crisp pleated skirt for clean movement and timeless poise.",
    fabric: "100% Combed Cotton Twill",
    care: "Machine wash cold gentle cycle. Hang dry.",
    sizes: ["XS", "S", "M", "L"],
    colors: DRESS_COLORS,
    image: "/images/photos/womens-dresses-3.jpg",
  },
  {
    id: "prod-04",
    slug: "sculpted-midi-wrap-dress",
    sku: "MA-W04-DR",
    name: "Savanna Breeze Midi Dress",
    audience: "Women",
    category: "Dresses",
    price: 110,
    badge: "NEW",
    description:
      "Lightweight everyday dress tailored for tropical comfort with a clean silhouette and breathable weave.",
    fabric: "100% Breathable Cotton-Linen",
    care: "Cold hand wash. Cool iron on reverse.",
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: DRESS_COLORS,
    image: "/images/photos/tops-3.jpg",
  },
  {
    id: "prod-05",
    slug: "minimalist-leather-chelsea-boots",
    sku: "MA-W05-SH",
    name: "Gold Metallic Evening Heels",
    audience: "Women",
    category: "Shoes",
    price: 115,
    badge: "SIGNATURE",
    description:
      "Statement heeled sandals with cushioned insoles—crafted to elevate dresses, traditional wrappers, and tailored sets.",
    fabric: "Metallic Calfskin Upper, Cushioned Leather Sole",
    care: "Wipe with a soft dry cloth. Store in dust bag.",
    sizes: ["36", "37", "38", "39", "40", "41"],
    colors: [
      { name: "Gold", hex: "#D97706", filterCss: "none" },
      {
        name: "Rose Bronze",
        hex: "#B85332",
        filterCss: "hue-rotate(-25deg) saturate(1.4)",
      },
      {
        name: "Silver",
        hex: "#9CA3AF",
        filterCss: "grayscale(1) brightness(1.08)",
      },
    ],
    image: "/images/photos/womens-shoes-3.jpg",
  },
  {
    id: "prod-06",
    slug: "womens-leather-slippers",
    sku: "MA-W06-SH",
    name: "Handcrafted Leather Slippers",
    audience: "Women",
    category: "Shoes",
    price: 75,
    badge: "NEW",
    description:
      "Supple leather slide slippers built for all-day comfort from market runs to weekend brunches.",
    fabric: "100% Full-Grain Leather",
    care: "Condition leather periodically.",
    sizes: ["36", "37", "38", "39", "40", "41"],
    colors: [
      { name: "Espresso", hex: "#4A2511", filterCss: "none" },
      {
        name: "Emerald",
        hex: "#064E3B",
        filterCss: "sepia(0.8) hue-rotate(95deg) saturate(1.8)",
      },
    ],
    image: "/images/photos/womens-shoes-1.jpg",
  },
  {
    id: "prod-07",
    slug: "womens-signature-heels",
    sku: "MA-W07-SH",
    name: "Classic Stiletto Heel Pumps",
    audience: "Women",
    category: "Shoes",
    price: 120,
    description:
      "Sleek pointed-toe pumps with a balanced heel height for weddings, office tailoring, and evening events.",
    fabric: "Smooth Calfskin & Leather Lining",
    care: "Wipe clean after wear.",
    sizes: ["36", "37", "38", "39", "40", "41"],
    colors: [
      { name: "Obsidian", hex: "#1A1410", filterCss: "none" },
      {
        name: "Terracotta",
        hex: "#B85332",
        filterCss: "sepia(0.8) hue-rotate(-30deg) saturate(2)",
      },
    ],
    image: "/images/photos/womens-shoes-2.jpg",
  },
  {
    id: "prod-08",
    slug: "structured-calfskin-tote",
    sku: "MA-W08-AC",
    name: "Structured Leather Tote Bag",
    audience: "Women",
    category: "Accessories",
    price: 130,
    badge: "NEW",
    description:
      "Spacious structured leather handbag with reinforced top handles and secure zip compartment for daily essentials.",
    fabric: "100% Full-Grain Pebble Leather",
    care: "Wipe with a soft dry cloth.",
    sizes: ["One Size"],
    colors: [
      { name: "Cognac", hex: "#7C3F1D", filterCss: "none" },
      {
        name: "Emerald",
        hex: "#064E3B",
        filterCss: "sepia(0.8) hue-rotate(95deg) saturate(1.8)",
      },
    ],
    image: "/images/photos/womens-bags-2.jpg",
  },
  {
    id: "prod-09",
    slug: "fine-ribbed-merino-turtleneck",
    sku: "MA-M01-TL",
    name: "Indigo & Black Check Shirt",
    audience: "Men",
    category: "Tailoring",
    price: 70,
    badge: "SIGNATURE",
    description:
      "Crisp woven cotton button-down shirt in deep indigo and black check, tailored for a sharp yet breathable fit.",
    fabric: "100% Long-Staple Combed Cotton",
    care: "Machine wash cold. Warm iron.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Indigo", hex: "#1E3A8A", filterCss: "none" },
      {
        name: "Emerald",
        hex: "#064E3B",
        filterCss: "hue-rotate(-70deg) saturate(1.2)",
      },
    ],
    image: "/images/photos/mens-shirts-1.jpg",
  },
  {
    id: "prod-10",
    slug: "pleated-wide-leg-trousers",
    sku: "MA-M02-TL",
    name: "Weekend Woven Plaid Shirt",
    audience: "Men",
    category: "Tailoring",
    price: 68,
    description:
      "Relaxed-fit woven cotton shirt with chest pocket detailing—pairs effortlessly with chinos, denim, or tailored trousers.",
    fabric: "100% Soft-Wash Cotton",
    care: "Machine wash cold. Tumble dry low.",
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Earth Plaid", hex: "#6E6259", filterCss: "none" },
      {
        name: "Terracotta",
        hex: "#B85332",
        filterCss: "sepia(0.6) hue-rotate(-25deg) saturate(1.8)",
      },
    ],
    image: "/images/photos/mens-shirts-3.jpg",
  },
  {
    id: "prod-11",
    slug: "monochrome-leather-derby-shoes",
    sku: "MA-M03-SH",
    name: "Street High-Top Sneakers",
    audience: "Men",
    category: "Shoes",
    price: 135,
    badge: "NEW",
    description:
      "Iconic high-top leather sneakers in bold red and black with padded ankle support and durable rubber cupsole.",
    fabric: "100% Leather Upper & Rubber Outsole",
    care: "Wipe clean with a damp cloth.",
    sizes: ["40", "41", "42", "43", "44", "45"],
    colors: [
      { name: "Crimson / Black", hex: "#B91C1C", filterCss: "none" },
      {
        name: "Emerald / Black",
        hex: "#064E3B",
        filterCss: "hue-rotate(135deg)",
      },
      {
        name: "Royal / Black",
        hex: "#1E3A8A",
        filterCss: "hue-rotate(220deg)",
      },
    ],
    image: "/images/photos/mens-shoes-1.jpg",
  },
  {
    id: "prod-12",
    slug: "mens-future-trainers",
    sku: "MA-M04-SH",
    name: "Urban Runner Trainers",
    audience: "Men",
    category: "Shoes",
    price: 118,
    badge: "SIGNATURE",
    description:
      "Lightweight everyday trainers with breathable mesh panels, suede overlays, and shock-absorbing sole.",
    fabric: "Mesh, Suede & EVA Foam Sole",
    care: "Spot clean with mild soap.",
    sizes: ["40", "41", "42", "43", "44", "45"],
    colors: [{ name: "Multi", hex: "#1A1410", filterCss: "none" }],
    image: "/images/photos/mens-shoes-3.jpg",
  },
  {
    id: "prod-13",
    slug: "architectural-acetate-frames",
    sku: "MA-M05-AC",
    name: "Nairobi Sun Acetate Frames",
    audience: "Men",
    category: "Accessories",
    price: 65,
    description:
      "Bold rectangular sunglasses sculpted from durable acetate with 100% UV-protective dark lenses.",
    fabric: "Acetate & UV400 Lenses",
    care: "Clean with microfiber cloth.",
    sizes: ["One Size"],
    colors: [{ name: "Ebony", hex: "#1A1410", filterCss: "none" }],
    image: "/images/photos/sunglasses-1.jpg",
  },
  {
    id: "prod-14",
    slug: "junior-pleated-linen-dress",
    sku: "MA-C01-DR",
    name: "Junior Blue Party Frock",
    audience: "Children",
    category: "Dresses",
    price: 55,
    badge: "NEW",
    description:
      "Charming kids' pleated frock in vibrant cotton—soft on the skin and perfect for family celebrations.",
    fabric: "100% Soft Combed Cotton",
    care: "Machine wash cold gentle cycle. Line dry.",
    sizes: ["4Y", "6Y", "8Y", "10Y", "12Y"],
    colors: [
      { name: "Sky Blue", hex: "#2563EB", filterCss: "none" },
      {
        name: "Emerald",
        hex: "#064E3B",
        filterCss: "hue-rotate(-75deg) saturate(1.2)",
      },
      {
        name: "Terracotta",
        hex: "#B85332",
        filterCss: "hue-rotate(140deg) saturate(1.3)",
      },
    ],
    image: "/images/photos/tops-1.jpg",
  },
  {
    id: "prod-15",
    slug: "junior-summer-sun-dress",
    sku: "MA-C02-DR",
    name: "Junior Floral Summer Dress",
    audience: "Children",
    category: "Dresses",
    price: 52,
    badge: "SIGNATURE",
    description:
      "Airy, comfortable kids' summer dress made for sunny afternoons, birthdays, and weekend outings.",
    fabric: "100% Organic Cotton",
    care: "Machine wash cold. Line dry.",
    sizes: ["4Y", "6Y", "8Y", "10Y", "12Y"],
    colors: [
      { name: "Coral / Ivory", hex: "#B85332", filterCss: "none" },
      {
        name: "Emerald",
        hex: "#064E3B",
        filterCss: "hue-rotate(110deg)",
      },
    ],
    image: "/images/photos/tops-2.jpg",
  },
  {
    id: "prod-16",
    slug: "junior-leather-court-sneakers",
    sku: "MA-C03-SH",
    name: "Junior Heritage Court Sneakers",
    audience: "Children",
    category: "Shoes",
    price: 65,
    badge: "SIGNATURE",
    description:
      "Durable low-top leather sneakers with cushioned footbed and flexible non-marking rubber sole for active kids.",
    fabric: "100% Smooth Leather Upper, Rubber Sole",
    care: "Wipe clean with a damp cloth.",
    sizes: ["28", "30", "32", "34", "35"],
    colors: [{ name: "Ivory / Navy", hex: "#FAF6EE", filterCss: "none" }],
    image: "/images/photos/sneakers.jpg",
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}
