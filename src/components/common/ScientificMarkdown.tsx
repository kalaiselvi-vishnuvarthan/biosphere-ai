import React, { useMemo, useState } from 'react';
import { Copy, Check, Sparkles } from 'lucide-react';

export interface ScientificMarkdownProps {
  content: string;
  className?: string;
  onCopyCode?: (code: string) => void;
}

interface BlockCode {
  type: 'code';
  language: string;
  code: string;
}

interface BlockHeading {
  type: 'heading';
  level: number;
  text: string;
}

interface BlockTable {
  type: 'table';
  headers: string[];
  rows: string[][];
}

interface BlockQuote {
  type: 'quote';
  text: string;
}

interface BlockList {
  type: 'list';
  ordered: boolean;
  items: string[];
}

interface BlockParagraph {
  type: 'paragraph';
  text: string;
}

type MarkdownBlock =
  | BlockCode
  | BlockHeading
  | BlockTable
  | BlockQuote
  | BlockList
  | BlockParagraph;

/**
 * Renders inline scientific notations including chemical formulas, subscripts,
 * superscripts, and standard markdown without mangling hyphens or words.
 */
function renderInlineTokens(rawText: string): React.ReactNode[] {
  if (!rawText) return [];

  // Match:
  // 1. `code`
  // 2. ***bold-italic***
  // 3. **bold** or __bold__
  // 4. *italic* or _italic_
  // 5. <sup>...</sup> and <sub>...</sub>
  // 6. Caret notation X^{sup}
  // 7. Common chemical formulas: e.g. C6H12O6, H2O, CO2, Ca2+, Na+, K+, etc.
  const regex = /(`[^`]+`|\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|<sup>[^<]+<\/sup>|<sub>[^<]+<\/sub>|\b(?:[A-Z][a-z]?\d+)+(?:[A-Z][a-z]?\d*)*\b|\b(?:Ca|Na|K|Mg|Cl|Fe|Zn|Cu|H)(?:2\+|3\+|\+|\-)\b)/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(rawText)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(rawText.substring(lastIndex, match.index));
    }

    const token = match[0];
    const key = `inline-${match.index}-${token.slice(0, 8)}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-slate-800/90 text-cyan-300 font-mono text-[11px] border border-slate-700/60"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('***') && token.endsWith('***')) {
      nodes.push(
        <strong key={key} className="text-cyan-200 font-semibold italic">
          {token.slice(3, -3)}
        </strong>
      );
    } else if ((token.startsWith('**') && token.endsWith('**')) || (token.startsWith('__') && token.endsWith('__'))) {
      nodes.push(
        <strong key={key} className="text-cyan-200 font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if ((token.startsWith('*') && token.endsWith('*')) || (token.startsWith('_') && token.endsWith('_'))) {
      nodes.push(
        <em key={key} className="text-teal-300 italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('<sup>') && token.endsWith('</sup>')) {
      nodes.push(
        <sup key={key} className="text-[10px] text-cyan-300 font-mono">
          {token.slice(5, -6)}
        </sup>
      );
    } else if (token.startsWith('<sub>') && token.endsWith('</sub>')) {
      nodes.push(
        <sub key={key} className="text-[10px] text-cyan-300 font-mono">
          {token.slice(5, -6)}
        </sub>
      );
    } else if (/^(?:Ca|Na|K|Mg|Cl|Fe|Zn|Cu|H)(?:2\+|3\+|\+|\-)$/.test(token)) {
      // Ion charge notation (e.g., Ca2+, Na+, Cl-)
      const ionMatch = token.match(/^([A-Z][a-z]?)(\d*[+\-])$/);
      if (ionMatch) {
        nodes.push(
          <span key={key} className="font-sans font-medium text-slate-100">
            {ionMatch[1]}
            <sup className="text-[10px] font-mono text-cyan-300">{ionMatch[2]}</sup>
          </span>
        );
      } else {
        nodes.push(token);
      }
    } else if (/^(?:[A-Z][a-z]?\d+)+(?:[A-Z][a-z]?\d*)*$/.test(token)) {
      // Chemical formula with numbers as subscripts (e.g. C6H12O6, H2O, CO2)
      // Break into element and number groups
      const parts = token.match(/([A-Z][a-z]*)(\d+)?/g);
      if (parts && parts.length > 0) {
        nodes.push(
          <span key={key} className="font-sans font-medium text-slate-100">
            {parts.map((p, idx) => {
              const elemMatch = p.match(/^([A-Z][a-z]*)(\d+)?$/);
              if (!elemMatch) return p;
              return (
                <React.Fragment key={`${key}-${idx}`}>
                  {elemMatch[1]}
                  {elemMatch[2] && <sub className="text-[10px] font-mono text-cyan-300">{elemMatch[2]}</sub>}
                </React.Fragment>
              );
            })}
          </span>
        );
      } else {
        nodes.push(token);
      }
    } else {
      nodes.push(token);
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < rawText.length) {
    nodes.push(rawText.substring(lastIndex));
  }

  return nodes;
}

export const ScientificMarkdown: React.FC<ScientificMarkdownProps> = ({
  content,
  className = '',
  onCopyCode,
}) => {
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  const handleCopy = (code: string, id: string) => {
    if (onCopyCode) {
      onCopyCode(code);
    } else {
      navigator.clipboard?.writeText(code);
    }
    setCopiedCodeId(id);
    setTimeout(() => {
      setCopiedCodeId(prev => (prev === id ? null : prev));
    }, 2000);
  };

  const blocks = useMemo<MarkdownBlock[]>(() => {
    if (!content || typeof content !== 'string') return [];

    const rawLines = content.split('\n');
    const result: MarkdownBlock[] = [];
    let i = 0;

    while (i < rawLines.length) {
      const line = rawLines[i];

      // 1. Code blocks (```language ... ```)
      if (line.trim().startsWith('```')) {
        const lang = line.trim().slice(3).trim();
        const codeLines: string[] = [];
        i++;
        while (i < rawLines.length && !rawLines[i].trim().startsWith('```')) {
          codeLines.push(rawLines[i]);
          i++;
        }
        result.push({
          type: 'code',
          language: lang || 'text',
          code: codeLines.join('\n'),
        });
        i++;
        continue;
      }

      // 2. Headings (#, ##, ###, ####)
      const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
      if (headingMatch) {
        result.push({
          type: 'heading',
          level: headingMatch[1].length,
          text: headingMatch[2].trim(),
        });
        i++;
        continue;
      }

      // 3. Markdown Tables (| header | ... |)
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        const tableLines: string[] = [];
        while (i < rawLines.length && rawLines[i].trim().startsWith('|') && rawLines[i].trim().endsWith('|')) {
          tableLines.push(rawLines[i].trim());
          i++;
        }
        if (tableLines.length >= 2) {
          const parseRow = (rowStr: string) =>
            rowStr
              .slice(1, -1)
              .split('|')
              .map(c => c.trim());
          const headers = parseRow(tableLines[0]);
          const isSeparator = (s: string) => /^:?-+:?$/.test(s.trim());
          const hasSep = parseRow(tableLines[1]).every(isSeparator);
          const rowStartIndex = hasSep ? 2 : 1;
          const rows = tableLines.slice(rowStartIndex).map(parseRow);
          result.push({ type: 'table', headers, rows });
          continue;
        }
      }

      // 4. Blockquotes (> ...)
      if (line.startsWith('>')) {
        const quoteLines: string[] = [];
        while (i < rawLines.length && rawLines[i].startsWith('>')) {
          quoteLines.push(rawLines[i].replace(/^>\s?/, ''));
          i++;
        }
        result.push({ type: 'quote', text: quoteLines.join(' ') });
        continue;
      }

      // 5. Bullet Lists (-, *, •) or Numbered Lists (1., 2.)
      if (/^(\s*[-*•]|\s*\d+\.)\s+/.test(line)) {
        const isOrdered = /^\s*\d+\.\s+/.test(line);
        const listItems: string[] = [];
        while (i < rawLines.length && /^(\s*[-*•]|\s*\d+\.)\s+/.test(rawLines[i])) {
          listItems.push(rawLines[i].replace(/^(\s*[-*•]|\s*\d+\.)\s+/, '').trim());
          i++;
        }
        result.push({ type: 'list', items: listItems, ordered: isOrdered });
        continue;
      }

      // 6. Regular paragraph (separated by blank lines)
      if (line.trim().length > 0) {
        const paraLines: string[] = [];
        while (
          i < rawLines.length &&
          rawLines[i].trim().length > 0 &&
          !rawLines[i].match(/^(#{1,4})\s+/) &&
          !rawLines[i].trim().startsWith('```') &&
          !rawLines[i].trim().startsWith('|') &&
          !rawLines[i].startsWith('>') &&
          !/^(\s*[-*•]|\s*\d+\.)\s+/.test(rawLines[i])
        ) {
          paraLines.push(rawLines[i]);
          i++;
        }
        result.push({ type: 'paragraph', text: paraLines.join('\n') });
        continue;
      }

      i++;
    }

    return result;
  }, [content]);

  return (
    <div className={`space-y-3 leading-relaxed text-slate-200 text-xs sm:text-sm ${className}`}>
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          if (block.level === 1) {
            return (
              <h2
                key={idx}
                className="text-base sm:text-lg font-bold text-white mt-4 mb-2 pb-1.5 border-b border-cyan-800/40 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{renderInlineTokens(block.text)}</span>
              </h2>
            );
          }
          if (block.level === 2) {
            return (
              <h3 key={idx} className="text-sm sm:text-base font-bold text-cyan-100 mt-3.5 mb-1.5">
                {renderInlineTokens(block.text)}
              </h3>
            );
          }
          if (block.level === 3) {
            return (
              <h4 key={idx} className="text-xs sm:text-sm font-semibold text-teal-200 mt-3 mb-1">
                {renderInlineTokens(block.text)}
              </h4>
            );
          }
          return (
            <h5 key={idx} className="text-xs font-semibold text-slate-300 mt-2 mb-1">
              {renderInlineTokens(block.text)}
            </h5>
          );
        }

        if (block.type === 'paragraph') {
          return (
            <p key={idx} className="text-slate-200 whitespace-pre-line leading-relaxed">
              {renderInlineTokens(block.text)}
            </p>
          );
        }

        if (block.type === 'list') {
          const Tag = block.ordered ? 'ol' : 'ul';
          return (
            <Tag
              key={idx}
              className={`my-2 space-y-1.5 pl-5 ${
                block.ordered ? 'list-decimal' : 'list-disc marker:text-cyan-400'
              }`}
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="text-slate-300 leading-relaxed">
                  {renderInlineTokens(item)}
                </li>
              ))}
            </Tag>
          );
        }

        if (block.type === 'table') {
          return (
            <div
              key={idx}
              className="my-3 overflow-x-auto rounded-xl border border-cyan-900/40 bg-slate-950/70 shadow-inner"
            >
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-cyan-950/40 border-b border-cyan-900/60">
                    {block.headers.map((h, hIdx) => (
                      <th
                        key={hIdx}
                        className="py-2 px-3 text-cyan-300 font-bold uppercase tracking-wider text-[11px]"
                      >
                        {renderInlineTokens(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {block.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className={rIdx % 2 === 0 ? 'bg-slate-900/30 hover:bg-cyan-950/20' : 'bg-transparent hover:bg-cyan-950/20'}
                    >
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="py-2 px-3 text-slate-300 align-top">
                          {renderInlineTokens(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === 'quote') {
          return (
            <blockquote
              key={idx}
              className="pl-3.5 border-l-2 border-cyan-400 bg-cyan-950/20 py-2 pr-3 rounded-r-lg my-2 text-xs sm:text-sm text-cyan-100 italic"
            >
              {renderInlineTokens(block.text)}
            </blockquote>
          );
        }

        if (block.type === 'code') {
          const codeId = `code-${idx}`;
          const isCopied = copiedCodeId === codeId;
          return (
            <div
              key={idx}
              className="my-3 rounded-xl border border-slate-800 bg-[#060a14] overflow-hidden text-xs shadow-lg"
            >
              <div className="px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-slate-400 font-mono text-[10px]">
                <span className="uppercase text-cyan-400 font-semibold">{block.language}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(block.code, codeId)}
                  className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400 font-medium">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-slate-400" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 overflow-x-auto text-slate-200 font-mono text-xs leading-relaxed">
                <code>{block.code}</code>
              </pre>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
};
