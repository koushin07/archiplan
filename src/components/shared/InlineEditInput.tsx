import { useEffect, useRef } from 'react';

interface InlineEditInputProps {
  value: string;
  onChange: (v: string) => void;
  onCommit: () => void;
  onCancel: () => void;
  accentColor?: string;
}

export default function InlineEditInput({
  value,
  onChange,
  onCommit,
  onCancel,
  accentColor,
}: InlineEditInputProps) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.focus();
      ref.current.select();
    }
  }, []);

  return (
    <input
      ref={ref}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onCommit();
        if (e.key === 'Escape') onCancel();
      }}
      onBlur={onCommit}
      className="flex-1 text-[13px] font-medium bg-transparent outline-none rounded px-1 -mx-1"
      style={{
        color: accentColor || 'var(--text-primary)',
        border: `1px solid ${accentColor || 'var(--accent-indigo)'}`,
        minWidth: 0,
      }}
      onClick={(e) => e.stopPropagation()}
    />
  );
}
