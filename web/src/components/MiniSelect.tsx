import { useState, useRef, useEffect } from 'react';

interface MiniSelectOption {
  value: string;
  label: string;
  group?: string;
}

interface MiniSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: MiniSelectOption[];
}

export default function MiniSelect({ value, onChange, options }: MiniSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selected = options.find((o) => o.value === value);

  const groups = new Map<string, MiniSelectOption[]>();
  options.forEach((opt) => {
    const g = opt.group || '';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)!.push(opt);
  });

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full input-field mt-1.5 text-[9px] text-left flex items-center justify-between"
      >
        <span className="truncate">{selected?.label || '全部'}</span>
        <svg className="w-3 h-3 ml-0.5 shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {Array.from(groups.entries()).map(([group, groupOptions]) => (
            <div key={group}>
              {group && (
                <div className="px-2.5 py-1 text-[8px] font-semibold text-gray-400 uppercase tracking-wider bg-gray-50">
                  {group}
                </div>
              )}
              {groupOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 text-[9px] hover:bg-primary-50 transition-colors ${
                    opt.value === value ? 'bg-primary-50 text-primary-600 font-medium' : 'text-gray-700'
                  } ${group ? 'pl-5' : ''}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}