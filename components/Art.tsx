import { artSvg } from "@/lib/art";
import type { Art as ArtKind } from "@/lib/types";

export default function Art({ kind, color, stripes, title, className }: { kind: ArtKind; color: string; stripes?: boolean; title?: string; className?: string }) {
  return <div className={className ? `art-box ${className}` : "art-box"} dangerouslySetInnerHTML={{ __html: artSvg(kind, color, { stripes, title }) }} />;
}
