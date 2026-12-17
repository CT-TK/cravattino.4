import type { CollectionName, Collections } from "../types";

export type Visibility = "public" | "private";

export interface Driver {
  list<C extends CollectionName>(c: C): Promise<Collections[C][]>;
  get<C extends CollectionName>(c: C, id: string): Promise<Collections[C] | null>;
  put<C extends CollectionName>(c: C, doc: Collections[C]): Promise<void>;
  remove(c: CollectionName, id: string): Promise<void>;
  saveFile(vis: Visibility, path: string, data: Buffer, type: string): Promise<string>;
  readFile(vis: Visibility, path: string): Promise<{ data: Buffer; type: string } | null>;
  deleteFile(vis: Visibility, path: string): Promise<void>;
  publicUrl(path: string): string;
}
