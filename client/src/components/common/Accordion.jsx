import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/formatters';

export function Accordion({ items = [], defaultOpenIndex = 0 }) {
  const [openIdx, setOpenIdx] = useState(defaultOpenIndex);

  return (
    <div className="space-y-3">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={item.question}
            className={cn(
              'overflow-hidden rounded-2xl border bg-white transition-all duration-150',
              isOpen ? 'border-navy-200 shadow-card' : 'border-slate-200/80 hover:border-slate-300'
            )}
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
            >
              <span className="text-sm font-semibold text-navy sm:text-base">{item.question}</span>
              <span
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy transition-transform duration-200',
                  isOpen && 'rotate-180 bg-brand-blue text-white'
                )}
              >
                <ChevronDown className="h-4 w-4" />
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-ink-muted sm:px-6">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
