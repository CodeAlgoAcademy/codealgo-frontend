import React, { ReactNode } from "react";
import Link from "next/link";

// Renders an FAQ answer from plain text with a few simple conventions:
//   - a blank line starts a new paragraph
//   - lines starting with "- " become a bulleted list
//   - lines starting with "1. ", "2. "... become a numbered list
//   - [label](url) becomes a link (site paths like /pricing stay in the site)
// Answers with none of these render as a single paragraph, as before.

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

function inline(text: string): ReactNode[] {
   const out: ReactNode[] = [];
   let last = 0;
   for (const match of Array.from(text.matchAll(LINK))) {
      const [whole, label, href] = match;
      const at = match.index ?? 0;
      if (at > last) out.push(text.slice(last, at));
      out.push(
         href.startsWith("/") ? (
            <Link key={at} href={href}>
               <a className="font-semibold text-mainColor underline">{label}</a>
            </Link>
         ) : (
            <a key={at} href={href} target="_blank" rel="noopener noreferrer" className="font-semibold text-mainColor underline">
               {label}
            </a>
         )
      );
      last = at + whole.length;
   }
   if (last < text.length) out.push(text.slice(last));
   return out;
}

const BULLET = /^-\s+/;
const NUMBERED = /^\d+\.\s+/;

export default function FaqAnswer({ text }: { text: string }) {
   const blocks: ReactNode[] = [];
   text.split(/\n\s*\n/).forEach((block, b) => {
      const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
      let i = 0;
      while (i < lines.length) {
         const kind = BULLET.test(lines[i]) ? "ul" : NUMBERED.test(lines[i]) ? "ol" : "p";
         if (kind === "p") {
            blocks.push(<p key={`${b}-${i}`}>{inline(lines[i])}</p>);
            i += 1;
            continue;
         }
         const pattern = kind === "ul" ? BULLET : NUMBERED;
         const items: string[] = [];
         while (i < lines.length && pattern.test(lines[i])) items.push(lines[i++].replace(pattern, ""));
         const List = kind;
         blocks.push(
            <List key={`${b}-${i}`} className={kind === "ul" ? "list-disc space-y-1 pl-5" : "list-decimal space-y-1 pl-5"}>
               {items.map((item, n) => (
                  <li key={n}>{inline(item)}</li>
               ))}
            </List>
         );
      }
   });
   return <>{blocks}</>;
}
