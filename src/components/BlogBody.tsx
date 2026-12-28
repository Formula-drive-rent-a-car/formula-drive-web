import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { withDirham } from "@/components/Dirham";

const linkPattern = /\[([^\]]+)\]\(([^)]+)\)/g;

function renderInline(text: string): ReactNode {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  const re = new RegExp(linkPattern);
  while ((match = re.exec(text))) {
    if (match.index > last) nodes.push(<Fragment key={`t-${last}`}>{withDirham(text.slice(last, match.index))}</Fragment>);
    const href = match[2];
    const label = match[1];
    const external = href.startsWith("http");
    nodes.push(
      external ? (
        <a key={`a-${match.index}`} href={href} className="link font-semibold text-red" target="_blank" rel="noopener">
          {label}
        </a>
      ) : (
        <Link key={`a-${match.index}`} href={href} className="link font-semibold text-red">
          {label}
        </Link>
      ),
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push(<Fragment key={`t-${last}`}>{withDirham(text.slice(last))}</Fragment>);
  return nodes;
}

export function BlogBody({ paragraphs, bullets }: { paragraphs: string[]; bullets?: string[] }) {
  return (
    <>
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="mt-5 max-w-[68ch]">
          {renderInline(paragraph)}
        </p>
      ))}
      {bullets && bullets.length > 0 && (
        <ul className="mt-5 flex max-w-[68ch] list-disc flex-col gap-3 pl-5">
          {bullets.map((item) => (
            <li key={item}>{renderInline(item)}</li>
          ))}
        </ul>
      )}
    </>
  );
}
