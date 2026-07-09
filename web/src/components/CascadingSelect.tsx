import { useState, useRef, useEffect } from 'react';

interface CascadingSelectProps {
  value: string;
  onChange: (value: string) => void;
  groups: { label: string; children: { value: string; label: string }[] }[];
}

export default function CascadingSelect({ value, onChange, groups }: CascadingSelectProps) {
  const [open, setOpen] = useState(false);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setActiveGroup(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selectedLabel = groups.flatMap((g) => g.children).find((c) => c.value === value)?.label || '全部分类';

  const activeGroupData = groups.find((g) => g.label === activeGroup);
  const activeChildren = activeGroupData?.children || [];

  const handlePrimaryClick = (groupLabel: string, children: { value: string; label: string }[]) => {
    if (children.length === 0) {
      setOpen(false);
      setActiveGroup(null);
      return;
    }
    setActiveGroup(groupLabel);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => { setOpen(!open); setActiveGroup(null); }}
        className="w-full input-field mt-1.5 text-[9px] lg:text-sm text-left flex items-center justify-between"
      >
        <span className="truncate">{selectedLabel}</span>
        <svg className="w-3 h-3 ml-0.5 shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden flex">
          <div className="w-32 lg:w-36 border-r border-gray-100 max-h-52 overflow-y-auto shrink-0">
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
              className={`w-full text-left px-2.5 py-2 text-[9px] lg:text-xs hover:bg-primary-50 transition-colors ${
                value === '' ? 'bg-primary-50 text-primary-600 font-medium' : 'text-gray-700'
              }`}
            >
              全部分类
            </button>
            {groups.map((g) => (
              <button
                key={g.label}
                type="button"
                onClick={() => handlePrimaryClick(g.label, g.children)}
                onMouseEnter={() => { if (g.children.length > 0) setActiveGroup(g.label); }}
                className={`w-full text-left px-2.5 py-2 text-[9px] lg:text-xs hover:bg-primary-50 flex items-center justify-between transition-colors ${
                  activeGroup === g.label ? 'bg-primary-50 text-primary-600' : 'text-gray-700'
                }`}
              >
                <span className="truncate">{g.label}</span>
                {g.children.length > 0 && (
                  <svg className="w-3 h-3 text-gray-400 shrink-0 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                )}
              </button>
            ))}
          </div>
          {activeGroup && activeChildren.length > 0 && (
            <div className="w-32 lg:w-36 max-h-52 overflow-y-auto shrink-0">
              {activeChildren.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => {
                    onChange(c.value);
                    setOpen(false);
                    setActiveGroup(null);
                  }}
                  className={`w-full text-left px-2.5 py-2 text-[9px] lg:text-xs hover:bg-primary-50 transition-colors ${
                    c.value === value ? 'bg-primary-50 text-primary-600 font-medium' : 'text-gray-700'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}