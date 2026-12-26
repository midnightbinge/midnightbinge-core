export interface ProductSize {
  size: string;
  /** Left out when the founders haven’t set a price. */
  price?: string;
}

export interface RelatedProduct {
  name: string;
  slug: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: "Roasted Makhana" | "Raw Makhana" | "Cripso";
  tagline: string;
  heartCopy: string;
  description: string;
  ingredients: string;
  allergens: string;
  sizes: ProductSize[];
  priceRange: string;
  image: string;
  color: string;
  related: RelatedProduct[];
}

// Prices are MRP from the price list of 1 May 2026.
const MAKHANA_SIZES: ProductSize[] = [
  { size: "12 g", price: "₹30" },
  { size: "55 g", price: "₹150" },
  { size: "77 g jar", price: "₹199" },
];
const CRIPSO_SIZES: ProductSize[] = [{ size: "50 g", price: "₹70" }];

// The printed Cripso labels are being checked, so the site doesn't repeat them.
const CRIPSO_INGREDIENTS = "We’re checking the full list for this pack.";
const CRIPSO_ALLERGENS = "If you have an allergy, write to wecare@midnightbinge.com before you buy.";

// Ingredients and allergens come from the back of each pack. Thai Sweet Heat's own allergen
// line leaves out peanut, but its ingredients include it, so it's named here.
export const products: Product[] = [
  {
    id: "thai-chilli",
    name: "Thai Sweet Heat",
    slug: "thai-sweet-heat",
    category: "Roasted Makhana",
    tagline: "A sweet start, a spicy finish.",
    heartCopy: "For nights that need something bold.",
    description: "Sweet first, then a slow chilli rise. Good company for a film that runs late.",
    ingredients: "Foxnut, Olive Oil, Sugar, Spices & Condiments (Green Chilli, Onion, Fennel, Mace, Nutmeg), Edible Salt, Corn Starch, Acidifying Agent (INS 330), Peanut, Colour (INS 160C), Flavour Enhancer (INS 627, INS 631), Natural Antioxidant (Rosemary Extract).",
    allergens: "Contains tree nuts and peanut. Made in a facility that also processes nuts and soya products. May contain foxnut shell pieces.",
    sizes: MAKHANA_SIZES,
    priceRange: "₹30 - ₹199",
    image: "/products/thai_sweet_chilli.png",
    color: "from-red-900/40",
    related: [
      { name: "Peri Peri Rush", slug: "peri-peri-rush", image: "/products/peri_peri_rush.png" },
      { name: "Achaari Punch Cripso", slug: "achari-punch-crispo", image: "/products/achari_punch_crispo.png" }
    ]
  },
  {
    id: "peri-peri",
    name: "Peri Peri Rush",
    slug: "peri-peri-rush",
    category: "Roasted Makhana",
    tagline: "Bold spice, bright tang.",
    heartCopy: "For the night you’re not ready to end.",
    description: "A zesty, peppery punch, with a little heat for a long evening.",
    ingredients: "Foxnut, Olive Oil, Spices & Condiments (Red Chilli, Onion, Dried Garlic, Carom Seeds, Cumin, Nutmeg, Mace, Black Pepper, Oregano), Salt, Corn Starch, Acidity Regulator (INS 330, INS 296), Natural Colour (INS 160C), Flavour Enhancer (INS 627, INS 631), Anticaking Agent (INS 551), Natural Antioxidant (Rosemary Extract).",
    allergens: "Contains tree nuts. Made in a facility that also processes nuts and soya products. May contain foxnut shell pieces.",
    sizes: MAKHANA_SIZES,
    priceRange: "₹30 - ₹199",
    image: "/products/peri_peri_rush.png",
    color: "from-orange-900/40",
    related: [
      { name: "Thai Sweet Heat", slug: "thai-sweet-heat", image: "/products/thai_sweet_chilli.png" },
      { name: "Tomato Mexicana Cripso", slug: "tomato-mexicana-crispo", image: "/products/tomato_mexicana_crispo.png" }
    ]
  },
  {
    id: "cheese",
    name: "Cheddar Cheezy Comfort",
    slug: "cheddar-cheezy-comfort",
    category: "Roasted Makhana",
    tagline: "Creamy, with herbs.",
    heartCopy: "For film nights and full sofas.",
    description: "Creamy and herby, with a crunch you can hear over the TV.",
    ingredients: "Foxnut, Olive Oil, Sugar, Spices and Condiments (Milk Solids, Tomato Powder), Salt, Corn Starch, Acidity Regulator (INS 330, INS 296), Herbs, Flavour Enhancer (INS 631, INS 627), Natural Colour (INS 160C), Anticaking Agent (INS 551), Natural Antioxidant (Rosemary Extract).",
    allergens: "Contains milk and nuts. Made in a facility that also processes nuts and soya products. May contain foxnut shell pieces.",
    sizes: MAKHANA_SIZES,
    priceRange: "₹30 - ₹199",
    image: "/products/cheddar_cheese_comfort.png",
    color: "from-yellow-700/40",
    related: [
      { name: "Ranch O’ Cheese Cripso", slug: "ranch-o-cheese-crispo", image: "/products/ranch_o_cheese_cripso.png" },
      { name: "Himalayan Salt & Pepper", slug: "himalayan-salt-pepper", image: "/products/himalayan_salt_and_pepper.png" }
    ]
  },
  {
    id: "tandoori",
    name: "Tandoori Barbeque",
    slug: "tandoori-barbeque",
    category: "Roasted Makhana",
    tagline: "A bold, smoky crunch.",
    heartCopy: "For slow evenings and long conversations.",
    description: "Smoky and slow-roasted. The kind of crunch that stays with you.",
    ingredients: "Foxnut, Olive Oil, Spices & Condiments (Red Chilli, Ginger, Ajwain, Dried Mango Powder, Garlic Powder, Onion Powder, Tomato, Hydrolyzed Vegetable Protein, Yeast Extract), Corn Starch, Acidity Regulator (INS 330), Flavour Enhancer (INS 627, INS 631), Anticaking Agent (INS 551), Natural Antioxidant (Rosemary Extract).",
    allergens: "Contains tree nuts and soya. Made in a facility that also processes nuts and soya products. May contain foxnut shell pieces.",
    sizes: MAKHANA_SIZES,
    priceRange: "₹30 - ₹199",
    image: "/products/tandoor_barbeque.png",
    color: "from-red-950/40",
    related: [
      { name: "Thai Sweet Heat", slug: "thai-sweet-heat", image: "/products/thai_sweet_chilli.png" },
      { name: "Achaari Punch Cripso", slug: "achari-punch-crispo", image: "/products/achari_punch_crispo.png" }
    ]
  },
  {
    id: "mint",
    name: "Jalapeño Mint",
    slug: "jalapeno-mint",
    category: "Roasted Makhana",
    tagline: "Cool mint, sharp heat.",
    heartCopy: "For late work and one last email.",
    description: "Fresh at first bite, fiery at the finish.",
    ingredients: "Foxnut, Olive Oil, Seasoning & Condiments (Salt, Sugar, Mango Powder, Mint Leaf, Chilli, Cumin, Black Pepper, Turmeric, Soya Sauce Powder), Flavour Enhancer (INS 627, INS 631), Acidity Regulator (INS 330), Natural Colour (INS 160), Anticaking Agent (INS 551), Thickening Agent (INS 414), Natural Antioxidant (Rosemary Extract).",
    allergens: "Contains tree nuts and soya. Made in a facility that also processes nuts and soya products. May contain foxnut shell pieces.",
    sizes: MAKHANA_SIZES,
    priceRange: "₹30 - ₹199",
    image: "/products/jalapeno_mint.png",
    color: "from-green-900/40",
    related: [
      { name: "Himalayan Salt & Pepper", slug: "himalayan-salt-pepper", image: "/products/himalayan_salt_and_pepper.png" },
      { name: "Raw Makhana", slug: "raw-makhana", image: "/products/raw_makhana.png" }
    ]
  },
  {
    id: "salt-pepper",
    name: "Himalayan Salt & Pepper",
    slug: "himalayan-salt-pepper",
    category: "Roasted Makhana",
    tagline: "Pure crunch, gentle salt, warm pepper.",
    heartCopy: "For a good book and a quiet hour.",
    description: "Pink salt and a warm hit of pepper. A classic that never goes out of style.",
    ingredients: "Foxnut, Olive Oil, Pink Salt, Spice & Condiments (Pepper Powder), Corn Starch, Flavour Enhancer (INS 627, INS 631), Acidity Regulator (INS 330), Anticaking Agent (INS 551), Natural Antioxidant (Rosemary Extract).",
    allergens: "Contains tree nuts. Made in a facility that also processes nuts and soya products. May contain foxnut shell pieces.",
    sizes: MAKHANA_SIZES,
    priceRange: "₹30 - ₹199",
    image: "/products/himalayan_salt_and_pepper.png",
    color: "from-zinc-800/40",
    related: [
      { name: "Raw Makhana", slug: "raw-makhana", image: "/products/raw_makhana.png" },
      { name: "Jalapeño Mint", slug: "jalapeno-mint", image: "/products/jalapeno_mint.png" }
    ]
  },
  {
    id: "raw-makhana",
    name: "Raw Makhana",
    slug: "raw-makhana",
    category: "Raw Makhana",
    tagline: "Naturally light, and ready for your kitchen.",
    heartCopy: "Just makhana. Nothing added.",
    description: "Plain makhana to roast, cook with or eat as it is.",
    ingredients: "Foxnuts (Makhana).",
    allergens: "Contains tree nuts. Packed in a unit that also processes nuts and dried fruits, so it may contain traces of other nuts or dried fruits.",
    sizes: [{ size: "100 g" }, { size: "200 g" }],
    priceRange: "Price coming soon",
    image: "/products/raw_makhana.png",
    color: "from-warm/20",
    related: [
      { name: "Himalayan Salt & Pepper", slug: "himalayan-salt-pepper", image: "/products/himalayan_salt_and_pepper.png" },
      { name: "Jalapeño Mint", slug: "jalapeno-mint", image: "/products/jalapeno_mint.png" }
    ]
  },
  {
    id: "achari",
    name: "Achaari Punch Cripso",
    slug: "achari-punch-crispo",
    category: "Cripso",
    tagline: "Sharp, lively, familiar.",
    heartCopy: "For when plain won’t do.",
    description: "Tangy and spicy, like the pickle jar at home. A light puff made from makhana.",
    ingredients: CRIPSO_INGREDIENTS,
    allergens: CRIPSO_ALLERGENS,
    sizes: CRIPSO_SIZES,
    priceRange: "₹70",
    image: "/products/achari_punch_crispo.png",
    color: "from-orange-700/40",
    related: [
      { name: "Tomato Mexicana Cripso", slug: "tomato-mexicana-crispo", image: "/products/tomato_mexicana_crispo.png" },
      { name: "Tandoori Barbeque", slug: "tandoori-barbeque", image: "/products/tandoor_barbeque.png" }
    ]
  },
  {
    id: "mexican",
    name: "Tomato Mexicana Cripso",
    slug: "tomato-mexicana-crispo",
    category: "Cripso",
    tagline: "A sharp, fiery kick.",
    heartCopy: "For days that ran long.",
    description: "Tomato with a kick that wakes you up. A light puff made from makhana.",
    ingredients: CRIPSO_INGREDIENTS,
    allergens: CRIPSO_ALLERGENS,
    sizes: CRIPSO_SIZES,
    priceRange: "₹70",
    image: "/products/tomato_mexicana_crispo.png",
    color: "from-red-800/40",
    related: [
      { name: "Fiesty Korean Cripso", slug: "feisty-korean-crispo", image: "/products/feisty_korean_crispo.png" },
      { name: "Peri Peri Rush", slug: "peri-peri-rush", image: "/products/peri_peri_rush.png" }
    ]
  },
  {
    id: "korean",
    name: "Fiesty Korean Cripso",
    slug: "feisty-korean-crispo",
    category: "Cripso",
    tagline: "Warm spices, a gentle smoky pull.",
    heartCopy: "For the craving that won’t wait.",
    description: "Like the first bite of your favourite curry, in a light puff made from makhana.",
    ingredients: CRIPSO_INGREDIENTS,
    allergens: CRIPSO_ALLERGENS,
    sizes: CRIPSO_SIZES,
    priceRange: "₹70",
    image: "/products/feisty_korean_crispo.png",
    color: "from-red-950/40",
    related: [
      { name: "Tomato Mexicana Cripso", slug: "tomato-mexicana-crispo", image: "/products/tomato_mexicana_crispo.png" },
      { name: "Mystery Masala Cripso", slug: "mystery-masala-crispo", image: "/products/mystery_masala_crispo.png" }
    ]
  },
  {
    id: "mystery",
    name: "Mystery Masala Cripso",
    slug: "mystery-masala-crispo",
    category: "Cripso",
    tagline: "Like a childhood chaat break.",
    heartCopy: "For evenings that feel like simpler ones.",
    description: "Tangy tomato, light masala and a street-side crunch. A light puff made from makhana.",
    ingredients: CRIPSO_INGREDIENTS,
    allergens: CRIPSO_ALLERGENS,
    sizes: CRIPSO_SIZES,
    priceRange: "₹70",
    image: "/products/mystery_masala_crispo.png",
    color: "from-indigo-900/40",
    related: [
      { name: "Fiesty Korean Cripso", slug: "feisty-korean-crispo", image: "/products/feisty_korean_crispo.png" },
      { name: "Ranch O’ Cheese Cripso", slug: "ranch-o-cheese-crispo", image: "/products/ranch_o_cheese_cripso.png" }
    ]
  },
  {
    id: "ranch",
    name: "Ranch O’ Cheese Cripso",
    slug: "ranch-o-cheese-crispo",
    category: "Cripso",
    tagline: "Cool and creamy, with a soft onion lift.",
    heartCopy: "For when you want something easy.",
    description: "A simple, comforting taste that always hits right. A light puff made from makhana.",
    ingredients: CRIPSO_INGREDIENTS,
    allergens: CRIPSO_ALLERGENS,
    sizes: CRIPSO_SIZES,
    priceRange: "₹70",
    image: "/products/ranch_o_cheese_cripso.png",
    color: "from-blue-900/40",
    related: [
      { name: "Mystery Masala Cripso", slug: "mystery-masala-crispo", image: "/products/mystery_masala_crispo.png" },
      { name: "Cheddar Cheezy Comfort", slug: "cheddar-cheezy-comfort", image: "/products/cheddar_cheese_comfort.png" }
    ]
  }
];
