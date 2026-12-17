import type { Category, LookbookItem, Product, Settings, Color } from "./types";

const c = (id: string, name_en: string, name_ar: string, hex: string): Color => ({ id, name_en, name_ar, hex });

export const palette = {
  navy: c("navy", "Navy", "كحلي", "#1F2A44"),
  burgundy: c("burgundy", "Burgundy", "خمري", "#6B1E2E"),
  black: c("black", "Black", "أسود", "#111111"),
  white: c("white", "White", "أبيض", "#F7F7F5"),
  sky: c("sky", "Sky blue", "أزرق سماوي", "#AFC6DE"),
  grey: c("grey", "Charcoal", "رمادي فحمي", "#4A4A4C"),
  camel: c("camel", "Camel", "جملي", "#B88A5A"),
  green: c("green", "Bottle green", "أخضر زجاجي", "#22412F")
};

export const defaultSettings: Settings = {
  id: "settings",
  whatsapp: "",
  announcement_en: "Delivery everywhere in Lebanon",
  announcement_ar: "التوصيل إلى كل المناطق في لبنان",
  delivery_en: "We deliver everywhere in Lebanon. We confirm the delivery fee and expected date with you on WhatsApp before we send your order.",
  delivery_ar: "نوصل إلى كل المناطق في لبنان. نؤكد معك كلفة التوصيل والموعد المتوقع عبر واتساب قبل إرسال طلبك.",
  social: { instagram: "", tiktok: "", facebook: "" },
  business: { legal_name: "", trade_name: "Cravattino", cr_number: "", address_en: "", address_ar: "", phone: "", email: "", hours_en: "", hours_ar: "" },
  home: {
    hero_title_en: "Dressed with intent",
    hero_title_ar: "أناقة عن قصد",
    hero_sub_en: "Ties, shirts and tailoring, delivered anywhere in Lebanon.",
    hero_sub_ar: "ربطات عنق وقمصان وبدلات، مع التوصيل إلى كل لبنان.",
    hero_image: "",
    season_en: "This season: deep colours, regimental stripes and shirts cut to be worn with a tie.",
    season_ar: "هذا الموسم: ألوان عميقة، خطوط مائلة، وقمصان مصممة لتُلبس مع ربطة عنق.",
    campaign_title_en: "The office, reconsidered",
    campaign_title_ar: "إطلالة المكتب من جديد",
    campaign_text_en: "Shirts and ties chosen to work together, from Monday to Friday.",
    campaign_text_ar: "قمصان وربطات عنق مختارة لتتناسق معاً، من الاثنين إلى الجمعة.",
    campaign_image: "",
    campaign_link: "/c/shirts"
  },
  policy_version: "2026-12-17"
};

export const seedCategories: Category[] = [
  { id: "cat-ties", slug: "ties", name_en: "Ties", name_ar: "ربطات عنق", sort: 1, art: "tie" },
  { id: "cat-shirts", slug: "shirts", name_en: "Shirts", name_ar: "قمصان", sort: 2, art: "shirt" },
  { id: "cat-suits", slug: "suits", name_en: "Suits", name_ar: "بدلات", sort: 3, art: "jacket" },
  { id: "cat-accessories", slug: "accessories", name_en: "Accessories", name_ar: "إكسسوارات", sort: 4, art: "pocket" },
  { id: "cat-gift-sets", slug: "gift-sets", name_en: "Gift sets", name_ar: "علب الهدايا", sort: 5, art: "giftbox" }
];

const now = Date.now();
const day = 86400000;
const p = (n: number, x: Omit<Product, "id" | "created_at" | "images" | "hidden" | "demo" | "fabric_en" | "fabric_ar" | "care_en" | "care_ar" | "occasions"> & Partial<Product>): Product => ({
  id: "demo-" + x.slug,
  created_at: new Date(now - n * day).toISOString(),
  images: [],
  hidden: false,
  demo: true,
  fabric_en: "",
  fabric_ar: "",
  care_en: "",
  care_ar: "",
  occasions: [],
  ...x
});

const tieSizes: string[] = [];
const shirtSizes = ["S", "M", "L", "XL", "XXL"];
const suitSizes = ["46", "48", "50", "52", "54", "56"];

export const seedProducts: Product[] = [
  p(1, { slug: "regimental-stripe-tie", category: "ties", name_en: "Regimental stripe tie", name_ar: "ربطة عنق بخطوط مائلة", desc_en: "Classic diagonal stripes in a medium width that suits most collars.", desc_ar: "خطوط مائلة كلاسيكية بعرض متوسط يناسب معظم الياقات.", price: 35, colors: [palette.burgundy, palette.navy, palette.green], sizes: tieSizes, art: "tie", is_new: true }),
  p(2, { slug: "solid-grenadine-tie", category: "ties", name_en: "Solid textured tie", name_ar: "ربطة عنق سادة بملمس", desc_en: "A plain tie with a visible weave, easy to pair with patterned shirts.", desc_ar: "ربطة عنق سادة بنسيج ظاهر، سهلة التنسيق مع القمصان المنقوشة.", price: 39, colors: [palette.navy, palette.black, palette.grey], sizes: tieSizes, art: "tie", is_new: true }),
  p(3, { slug: "classic-bow-tie", category: "ties", name_en: "Self-tie bow tie", name_ar: "بابيون للربط اليدوي", desc_en: "Adjustable bow tie for evenings and weddings.", desc_ar: "بابيون قابل للتعديل للسهرات والأعراس.", price: 29, colors: [palette.black, palette.burgundy], sizes: tieSizes, art: "bowtie", is_new: false, occasions: ["wedding"] }),
  p(4, { slug: "oxford-shirt", category: "shirts", name_en: "Oxford button-down shirt", name_ar: "قميص أكسفورد بأزرار على الياقة", desc_en: "Everyday shirt with a soft button-down collar.", desc_ar: "قميص يومي بياقة ناعمة بأزرار.", price: 45, colors: [palette.white, palette.sky], sizes: shirtSizes, art: "shirt", is_new: true }),
  p(5, { slug: "poplin-dress-shirt", category: "shirts", name_en: "Poplin dress shirt", name_ar: "قميص بوبلين رسمي", desc_en: "Smooth, crisp shirt with a semi-spread collar, made for wearing with a tie.", desc_ar: "قميص ناعم ومشدود بياقة نصف مفتوحة، مصمم ليُلبس مع ربطة عنق.", price: 49, colors: [palette.white, palette.sky], sizes: shirtSizes, art: "shirt", is_new: false }),
  p(6, { slug: "pique-polo", category: "shirts", name_en: "Piqué polo", name_ar: "قميص بولو", desc_en: "Short-sleeve polo with a structured collar.", desc_ar: "قميص بولو بأكمام قصيرة وياقة متماسكة.", price: 32, colors: [palette.navy, palette.white, palette.green], sizes: shirtSizes, art: "polo", is_new: false }),
  p(7, { slug: "two-piece-suit", category: "suits", name_en: "Two-piece suit", name_ar: "بدلة من قطعتين", desc_en: "Single-breasted jacket with matching trousers.", desc_ar: "جاكيت بصف أزرار واحد مع بنطلون مطابق.", price: 290, colors: [palette.navy, palette.grey], sizes: suitSizes, art: "jacket", is_new: true }),
  p(8, { slug: "tailored-vest", category: "suits", name_en: "Tailored waistcoat", name_ar: "صدرية مفصّلة", desc_en: "Five-button waistcoat to wear with or without a jacket.", desc_ar: "صدرية بخمسة أزرار تُلبس مع الجاكيت أو من دونه.", price: 75, colors: [palette.grey, palette.navy, palette.black], sizes: suitSizes, art: "vest", is_new: false, occasions: ["wedding"] }),
  p(9, { slug: "pocket-square", category: "accessories", name_en: "Pocket square", name_ar: "منديل جيب", desc_en: "Hand-rolled edges, folds neatly in a jacket pocket.", desc_ar: "حواف ملفوفة يدوياً، يُطوى بسهولة في جيب الجاكيت.", price: 18, colors: [palette.white, palette.burgundy, palette.sky], sizes: tieSizes, art: "pocket", is_new: false }),
  p(10, { slug: "leather-belt", category: "accessories", name_en: "Leather belt", name_ar: "حزام جلد", desc_en: "Plain belt with a brushed buckle.", desc_ar: "حزام سادة بإبزيم مصقول.", price: 40, colors: [palette.black, palette.camel], sizes: ["85", "90", "95", "100", "105"], art: "belt", is_new: false }),
  p(11, { slug: "knot-cufflinks", category: "accessories", name_en: "Knot cufflinks", name_ar: "أزرار أكمام بشكل عقدة", desc_en: "Small knot cufflinks for double-cuff shirts.", desc_ar: "أزرار أكمام صغيرة لقمصان الأكمام المزدوجة.", price: 22, colors: [palette.burgundy, palette.navy], sizes: tieSizes, art: "cufflinks", is_new: false }),
  p(12, { slug: "tie-and-square-box", category: "gift-sets", name_en: "Tie and pocket square box", name_ar: "علبة ربطة عنق ومنديل جيب", desc_en: "A tie with a matching pocket square, packed in a Cravattino box.", desc_ar: "ربطة عنق مع منديل جيب متناسق، في علبة كرافاتينو.", price: 49, colors: [palette.burgundy, palette.navy], sizes: tieSizes, art: "giftbox", is_new: true, occasions: ["fathers-day", "birthday", "christmas", "corporate"] }),
  p(13, { slug: "groom-set", category: "gift-sets", name_en: "Groom set", name_ar: "طقم العريس", desc_en: "Bow tie, pocket square and cufflinks in one box.", desc_ar: "بابيون ومنديل جيب وأزرار أكمام في علبة واحدة.", price: 65, colors: [palette.black, palette.burgundy], sizes: tieSizes, art: "giftbox", is_new: false, occasions: ["wedding", "birthday"] }),
  p(14, { slug: "office-trio", category: "gift-sets", name_en: "Office trio", name_ar: "ثلاثية المكتب", desc_en: "Tie, cufflinks and belt, chosen to go together.", desc_ar: "ربطة عنق وأزرار أكمام وحزام، مختارة لتتناسق معاً.", price: 85, colors: [palette.navy, palette.black], sizes: tieSizes, art: "giftbox", is_new: false, occasions: ["fathers-day", "christmas", "corporate"] })
];

export const seedLookbook: LookbookItem[] = [
  { id: "look-1", art: "jacket", tint: "#1F2A44", caption_en: "Navy suit, white poplin shirt, burgundy stripe tie", caption_ar: "بدلة كحلية، قميص بوبلين أبيض، ربطة عنق خمرية مقلّمة", product_ids: ["demo-two-piece-suit", "demo-poplin-dress-shirt", "demo-regimental-stripe-tie"], sort: 1, demo: true },
  { id: "look-2", art: "shirt", tint: "#AFC6DE", caption_en: "Sky oxford with a textured navy tie", caption_ar: "قميص أكسفورد سماوي مع ربطة عنق كحلية", product_ids: ["demo-oxford-shirt", "demo-solid-grenadine-tie"], sort: 2, demo: true },
  { id: "look-3", art: "vest", tint: "#4A4A4C", caption_en: "Charcoal waistcoat and black bow tie for the evening", caption_ar: "صدرية رمادية وبابيون أسود للسهرة", product_ids: ["demo-tailored-vest", "demo-classic-bow-tie"], sort: 3, demo: true },
  { id: "look-4", art: "polo", tint: "#22412F", caption_en: "Bottle green polo for the weekend", caption_ar: "بولو أخضر لعطلة نهاية الأسبوع", product_ids: ["demo-pique-polo", "demo-leather-belt"], sort: 4, demo: true }
];
