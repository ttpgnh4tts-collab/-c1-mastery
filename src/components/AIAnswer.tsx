import type { ReactNode } from 'react';

function inlineMarkdown(text: string): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  return text.split(pattern).filter(Boolean).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('*') && part.endsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    return part;
  });
}

function directionFor(text: string): 'rtl' | 'ltr' {
  return /[\u0590-\u08FF]/.test(text) ? 'rtl' : 'ltr';
}

/** Renders a deliberately small, safe Markdown subset. Raw HTML and links are never interpreted. */
export function AIAnswer({ answer, label = 'شرح المدرّس الذكي' }: { answer: string; label?: string }) {
  const lines = answer.replace(/\r\n?/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let listType: 'ul' | 'ol' | null = null;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    const content = paragraph.join(' ').trim();
    if (content) blocks.push(<p key={`p-${blocks.length}`} dir={directionFor(content)}>{inlineMarkdown(content)}</p>);
    paragraph = [];
  };
  const flushList = () => {
    if (!list.length || !listType) return;
    const Tag = listType;
    blocks.push(<Tag key={`list-${blocks.length}`}>{list.map((item, index) => <li key={index} dir={directionFor(item)}>{inlineMarkdown(item)}</li>)}</Tag>);
    list = [];
    listType = null;
  };

  lines.forEach(line => {
    const value = line.trim();
    if (!value) { flushParagraph(); flushList(); return; }
    const heading = value.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph(); flushList();
      const level = heading[1].length;
      const content = heading[2];
      const props = { key: `h-${blocks.length}`, dir: directionFor(content) as 'rtl' | 'ltr' };
      blocks.push(level === 1 ? <h3 {...props}>{inlineMarkdown(content)}</h3> : level === 2 ? <h4 {...props}>{inlineMarkdown(content)}</h4> : <h5 {...props}>{inlineMarkdown(content)}</h5>);
      return;
    }
    const bullet = value.match(/^[-*•]\s+(.+)$/);
    const numbered = value.match(/^\d+[.)]\s+(.+)$/);
    if (bullet || numbered) {
      flushParagraph();
      const nextType = bullet ? 'ul' : 'ol';
      if (listType && listType !== nextType) flushList();
      listType = nextType;
      list.push((bullet || numbered)![1]);
      return;
    }
    flushList();
    paragraph.push(value);
  });
  flushParagraph(); flushList();

  return <section className="ai-answer" aria-live="polite" aria-label={label}>{blocks}</section>;
}
