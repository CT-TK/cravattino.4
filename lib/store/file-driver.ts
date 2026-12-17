import { promises as fs } from "node:fs";
import path from "node:path";
import type { CollectionName, Collections } from "../types";
import type { Driver, Visibility } from "./driver";

const root = path.join(process.cwd(), "data");
const dbFile = path.join(root, "db.json");
const uploads = path.join(root, "uploads");

type Db = { [K in CollectionName]: Collections[K][] };

let queue: Promise<unknown> = Promise.resolve();
const lockFile = dbFile + ".lock";

const empty = (): Db => ({ categories: [], products: [], lookbook: [], quotes: [], subscribers: [], settings: [] });

async function load(): Promise<Db> {
  try {
    return { ...empty(), ...JSON.parse(await fs.readFile(dbFile, "utf8")) };
  } catch {
    return empty();
  }
}

async function persist(db: Db) {
  await fs.mkdir(root, { recursive: true });
  const tmp = `${dbFile}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, dbFile);
}

async function withLock<T>(fn: () => Promise<T>): Promise<T> {
  await fs.mkdir(root, { recursive: true });
  for (let i = 0; ; i++) {
    try {
      const h = await fs.open(lockFile, "wx");
      await h.close();
      break;
    } catch {
      try {
        const st = await fs.stat(lockFile);
        if (Date.now() - st.mtimeMs > 10000) await fs.rm(lockFile, { force: true });
      } catch {}
      if (i > 400) throw new Error("Database is busy");
      await new Promise((r) => setTimeout(r, 25));
    }
  }
  try {
    return await fn();
  } finally {
    await fs.rm(lockFile, { force: true });
  }
}

function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(() => withLock(fn), () => withLock(fn));
  queue = run.catch(() => undefined);
  return run;
}

function safeJoin(vis: Visibility, p: string) {
  const base = path.join(uploads, vis);
  const full = path.normalize(path.join(base, p));
  if (!full.startsWith(base + path.sep)) throw new Error("Invalid path");
  return full;
}

export const fileDriver: Driver = {
  async list(c) {
    const db = await load();
    return db[c] as never;
  },
  async get(c, id) {
    const db = await load();
    const found = (db[c] as { id: string }[]).find((d) => d.id === id);
    return found ? (found as never) : null;
  },
  put(c, doc) {
    return serial(async () => {
      const db = await load();
      const arr = db[c] as { id: string }[];
      const i = arr.findIndex((d) => d.id === (doc as { id: string }).id);
      if (i >= 0) arr[i] = structuredClone(doc); else arr.push(structuredClone(doc));
      await persist(db);
    });
  },
  remove(c, id) {
    return serial(async () => {
      const db = await load();
      (db as Record<string, { id: string }[]>)[c] = (db[c] as { id: string }[]).filter((d) => d.id !== id);
      await persist(db);
    });
  },
  async saveFile(vis, p, data, type) {
    const full = safeJoin(vis, p);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, data);
    await fs.writeFile(full + ".type", type);
    return p;
  },
  async readFile(vis, p) {
    try {
      const full = safeJoin(vis, p);
      const [data, type] = await Promise.all([fs.readFile(full), fs.readFile(full + ".type", "utf8")]);
      return { data, type };
    } catch {
      return null;
    }
  },
  async deleteFile(vis, p) {
    try {
      const full = safeJoin(vis, p);
      await fs.rm(full, { force: true });
      await fs.rm(full + ".type", { force: true });
    } catch {}
  },
  publicUrl(p) {
    return "/media/" + p;
  }
};
