export const config = {
  siteUrl: process.env.SITE_URL || "http://localhost:3000",
  adminPasswordHash: process.env.ADMIN_PASSWORD_HASH || "",
  sessionSecret: process.env.SESSION_SECRET || "",
  supabaseUrl: process.env.SUPABASE_URL || "",
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  publicBucket: process.env.SUPABASE_PUBLIC_BUCKET || "public-media",
  privateBucket: process.env.SUPABASE_PRIVATE_BUCKET || "private-uploads",
  telegramToken: process.env.TELEGRAM_BOT_TOKEN || "",
  telegramChatId: process.env.TELEGRAM_CHAT_ID || "",
  telegramWebhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET || "",
  isProd: process.env.NODE_ENV === "production"
};

export const useSupabase = () => Boolean(config.supabaseUrl && config.supabaseKey);
export const telegramReady = () => Boolean(config.telegramToken && config.telegramChatId);
