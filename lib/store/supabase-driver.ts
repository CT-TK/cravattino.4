import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "../config";
import type { Driver } from "./driver";

let client: SupabaseClient | null = null;
const sb = () => {
  if (!client) client = createClient(config.supabaseUrl, config.supabaseKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
};

const bucket = (vis: "public" | "private") => (vis === "public" ? config.publicBucket : config.privateBucket);

export const supabaseDriver: Driver = {
  async list(c) {
    const { data, error } = await sb().from("documents").select("data").eq("collection", c).order("created_at", { ascending: true }).limit(5000);
    if (error) throw error;
    return (data || []).map((r) => r.data) as never;
  },
  async get(c, id) {
    const { data, error } = await sb().from("documents").select("data").eq("collection", c).eq("id", id).maybeSingle();
    if (error) throw error;
    return (data?.data ?? null) as never;
  },
  async put(c, doc) {
    const { error } = await sb().from("documents").upsert({ collection: c, id: (doc as { id: string }).id, data: doc, updated_at: new Date().toISOString() }, { onConflict: "collection,id" });
    if (error) throw error;
  },
  async remove(c, id) {
    const { error } = await sb().from("documents").delete().eq("collection", c).eq("id", id);
    if (error) throw error;
  },
  async saveFile(vis, p, data, type) {
    const { error } = await sb().storage.from(bucket(vis)).upload(p, data, { contentType: type, upsert: false });
    if (error) throw error;
    return p;
  },
  async readFile(vis, p) {
    const { data, error } = await sb().storage.from(bucket(vis)).download(p);
    if (error || !data) return null;
    return { data: Buffer.from(await data.arrayBuffer()), type: data.type || "application/octet-stream" };
  },
  async deleteFile(vis, p) {
    await sb().storage.from(bucket(vis)).remove([p]);
  },
  publicUrl(p) {
    return sb().storage.from(config.publicBucket).getPublicUrl(p).data.publicUrl;
  }
};
