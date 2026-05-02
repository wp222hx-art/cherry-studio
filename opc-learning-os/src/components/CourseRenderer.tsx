'use client';
import { useMemo } from 'react';

export interface ContentBlock {
  type: 'intro' | 'concept' | 'architecture' | 'workflow' | 'practice' | 'comparison' | 'tip' | 'summary';
  title?: string;
  body?: string;
  items?: string[];
  rows?: Array<Record<string, string>>;
  columns?: string[];
}

export default function CourseRenderer({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div>
      {blocks.map((b, i) => <Block key={i} block={b} />)}
    </div>
  );
}

function Block({ block }: { block: ContentBlock }) {
  const cls = useMemo(() => {
    switch (block.type) {
      case 'intro': return 'lc-block glass-soft p-5';
      case 'tip': return 'lc-block lc-tip';
      default: return 'lc-block glass-soft p-5';
    }
  }, [block.type]);

  return (
    <div className={cls}>
      {block.title && <div className="lc-h2">{badge(block.type)} {block.title}</div>}
      {block.body && <div className="lc-body whitespace-pre-line mb-3">{block.body}</div>}
      {block.items && block.items.length > 0 && (
        <ul className="lc-list">{block.items.map((it, i) => <li key={i}>{it}</li>)}</ul>
      )}
      {block.columns && block.rows && (
        <div className="overflow-x-auto">
          <table className="lc-table">
            <thead>
              <tr>{block.columns.map(c => <th key={c}>{c}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((r, i) => (
                <tr key={i}>
                  {block.columns!.map(c => <td key={c}>{r[c] ?? ''}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function badge(type: string) {
  const map: Record<string, string> = {
    intro: '📌',
    concept: '💡',
    architecture: '🏗️',
    workflow: '⚙️',
    practice: '🎯',
    comparison: '⚖️',
    tip: '💎',
    summary: '🏁'
  };
  return <span className="mr-2">{map[type] || '▸'}</span>;
}
