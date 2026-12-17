import { en } from "./en";
import { ar } from "./ar";
import type { Locale } from "../types";

export const locales: Locale[] = ["en", "ar"];
export const isLocale = (x: string): x is Locale => x === "en" || x === "ar";
export const dict = (l: Locale) => (l === "ar" ? ar : en);
export type { Dict } from "./en";
