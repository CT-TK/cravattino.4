export type Locale = "en" | "ar";

export type Art =
  | "tie" | "bowtie" | "shirt" | "polo" | "jacket" | "vest" | "scarf"
  | "pocket" | "belt" | "cufflinks" | "trousers" | "giftbox";

export type Color = { id: string; name_en: string; name_ar: string; hex: string };

export type Category = {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  sort: number;
  art: Art;
  image?: string;
  hidden?: boolean;
};

export type Product = {
  id: string;
  slug: string;
  category: string;
  name_en: string;
  name_ar: string;
  desc_en: string;
  desc_ar: string;
  price: number | null;
  colors: Color[];
  sizes: string[];
  fabric_en: string;
  fabric_ar: string;
  care_en: string;
  care_ar: string;
  images: string[];
  art: Art;
  occasions: string[];
  is_new: boolean;
  hidden: boolean;
  demo?: boolean;
  created_at: string;
};

export type LookbookItem = {
  id: string;
  image?: string;
  art: Art;
  tint: string;
  caption_en: string;
  caption_ar: string;
  product_ids: string[];
  sort: number;
  demo?: boolean;
};

export type QuoteKind = "uniform" | "wedding" | "gift" | "general";
export type QuoteStatus = "new" | "contacted" | "quoted" | "won" | "lost";

export type QuoteLine = { label: string; value: string };

export type Quote = {
  id: string;
  number: string;
  kind: QuoteKind;
  status: QuoteStatus;
  created_at: string;
  locale: Locale;
  contact: { company?: string; name: string; phone: string; email?: string; city: string };
  lines: QuoteLine[];
  logo_path?: string;
  logo_type?: string;
  preview_path?: string;
  admin_notes?: string;
  consent_at: string;
  telegram_sent?: boolean;
};

export type Subscriber = {
  id: string;
  name?: string;
  phone: string;
  locale: Locale;
  consent_at: string;
  created_at: string;
};

export type Settings = {
  id: "settings";
  whatsapp: string;
  announcement_en: string;
  announcement_ar: string;
  delivery_en: string;
  delivery_ar: string;
  social: { instagram: string; tiktok: string; facebook: string };
  business: {
    legal_name: string;
    trade_name: string;
    cr_number: string;
    address_en: string;
    address_ar: string;
    phone: string;
    email: string;
    hours_en: string;
    hours_ar: string;
  };
  home: {
    hero_title_en: string;
    hero_title_ar: string;
    hero_sub_en: string;
    hero_sub_ar: string;
    hero_image: string;
    season_en: string;
    season_ar: string;
    campaign_title_en: string;
    campaign_title_ar: string;
    campaign_text_en: string;
    campaign_text_ar: string;
    campaign_image: string;
    campaign_link: string;
  };
  policy_version: string;
};

export type Collections = {
  categories: Category;
  products: Product;
  lookbook: LookbookItem;
  quotes: Quote;
  subscribers: Subscriber;
  settings: Settings;
};

export type CollectionName = keyof Collections;
