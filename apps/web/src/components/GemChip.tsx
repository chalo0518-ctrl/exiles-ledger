import { useState } from "react";
import { resolveGem, splitGemShortcodes, type ResolvedGem, type UiLocale } from "@poe2-regex/data";
import "./GemChip.css";

export default function GemChip({ gem }: { gem: ResolvedGem }) {
  const [artFailed, setArtFailed] = useState(false);
  const icon = gem.iconUrl && !artFailed ? gem.iconUrl : null;
  return (
    <a
      className="gem-chip"
      data-color={gem.color}
      data-kind={gem.kind}
      data-slug={gem.slug}
      href={gem.href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {icon ? (
        <img alt="" width={20} height={20} src={icon} onError={() => setArtFailed(true)} />
      ) : (
        <i className="gem-dot" aria-hidden="true" />
      )}
      <span>{gem.label}</span>
    </a>
  );
}

/** Renders explicit `[[gem:]]` shortcodes. Other text is left unchanged. */
export function GemText({ text, locale }: { text: string; locale: UiLocale }) {
  const parts = splitGemShortcodes(text);
  if (parts.every((part) => part.kind === "text")) return text;
  return (
    <>
      {parts.map((part, index) => {
        if (part.kind === "text") return part.value;
        const gem = resolveGem(part.query, locale);
        if (!gem) return part.raw;
        return <GemChip key={`${part.query}:${index}`} gem={gem} />;
      })}
    </>
  );
}
