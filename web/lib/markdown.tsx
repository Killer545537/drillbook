// Server-only markdown: GFM tables, $math$ via KaTeX, and asset: images served from R2.
// The page imports katex/dist/katex.min.css; the libraries here never reach the browser.
import Image from "next/image";
import type { ComponentProps, ReactNode } from "react";
import Markdown, { type Components, defaultUrlTransform } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import { env } from "../env.ts";

export type ImageInfo = { text: string; width: number; height: number };

const ASSET = /^asset:([0-9a-f]{64})$/u;
const IMAGE_REF = /!\[([^\]]*)\]\(asset:([0-9a-f]{64})\)/gu;
export const assetRefs = (md: string) => [...md.matchAll(IMAGE_REF)].map(([, , sha]) => sha ?? "");

/** Fill in alt text (the asset's description when the markdown has none) and size, so rendering needs no lookups. */
export function withImageInfo(md: string, images: ReadonlyMap<string, ImageInfo>) {
  return md.replaceAll(IMAGE_REF, (whole, alt: string, sha: string) => {
    const info = images.get(sha);
    if (info === undefined) return whole;
    const text = alt === "" ? info.text.replaceAll(/[[\]\n]/gu, " ") : alt;
    return `![${text}](asset:${sha} "${info.width}x${info.height}")`;
  });
}

function assetUrl(sha: string) {
  const base = env.ASSETS_URL;
  if (base === undefined) throw new Error("ASSETS_URL is not set (the R2 public URL, from step 4)");
  return `${base}/assets/${sha}.webp`;
}

function AssetImage({ src, alt, title }: ComponentProps<"img">) {
  const sha = typeof src === "string" ? ASSET.exec(src)?.[1] : undefined;
  const [width = 0, height = 0] = (title ?? "").split("x").map(Number);
  if (sha === undefined || width === 0 || height === 0) return null;
  // ponytail: unoptimized, the WebP from R2 is already sized; Vercel image optimization would only add cost.
  return (
    <Image
      src={assetUrl(sha)}
      alt={alt ?? ""}
      width={width}
      height={height}
      unoptimized
      className="h-auto max-w-full"
    />
  );
}

const Unwrap = ({ children }: { children?: ReactNode }) => children;

const REMARK = [remarkGfm, remarkMath];
const REHYPE = [rehypeKatex];
const COMPONENTS: Components = { img: AssetImage };
const INLINE_COMPONENTS: Components = { img: AssetImage, p: Unwrap };
const keepAssets = (url: string) => (ASSET.test(url) ? url : defaultUrlTransform(url));

export function Md({ children }: { children: string }) {
  return (
    <div className="md">
      <Markdown remarkPlugins={REMARK} rehypePlugins={REHYPE} components={COMPONENTS} urlTransform={keepAssets}>
        {children}
      </Markdown>
    </div>
  );
}

/** For text inside a <button> (answer options): paragraphs unwrapped, so only phrasing content is rendered. */
export function MdInline({ children }: { children: string }) {
  return (
    <span className="md-inline">
      <Markdown remarkPlugins={REMARK} rehypePlugins={REHYPE} components={INLINE_COMPONENTS} urlTransform={keepAssets}>
        {children}
      </Markdown>
    </span>
  );
}
