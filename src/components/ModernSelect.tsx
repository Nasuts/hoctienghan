import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface ModernSelectOption {
  value: string;
  label: string;
  badge?: string;
}

export interface ModernSelectProps {
  id?: string;
  ariaLabel: string;
  value: string;
  options: ModernSelectOption[];
  onChange: (value: string) => void;
  variant?: 'default' | 'pill';
  align?: 'left' | 'right';
}

export function ModernSelect({
  id,
  ariaLabel,
  value,
  options,
  onChange,
  variant = 'default',
  align = 'left',
}: ModernSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const isPill = variant === 'pill';

  return (
    <div
      ref={rootRef}
      style={{
        position: 'relative',
        flex: isPill ? '0 0 auto' : '1 1 0',
        minWidth: 0,
      }}
    >
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        style={{
          width: isPill ? 'auto' : '100%',
          minHeight: isPill ? 34 : 42,
          padding: isPill ? '4px 10px' : '8px 12px',
          borderRadius: isPill ? 'var(--radius-pill)' : 'var(--radius-sm)',
          border: `1.5px solid ${open || isPill ? 'var(--color-primary)' : 'var(--color-border-strong)'}`,
          background: isPill ? 'var(--color-primary-soft)' : 'var(--color-surface)',
          color: isPill ? 'var(--color-primary-dark)' : 'var(--color-text)',
          fontSize: isPill ? '0.78rem' : '0.88rem',
          fontWeight: isPill ? 800 : 700,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
          cursor: 'pointer',
          boxShadow: open ? '0 0 0 3px rgba(79, 70, 229, 0.14)' : '0 1px 2px rgba(15, 23, 42, 0.05)',
          transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
        }}
      >
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            textAlign: 'left',
          }}
        >
          {selected?.label ?? ''}
        </span>
        <ChevronDown
          size={isPill ? 14 : 16}
          aria-hidden="true"
          style={{
            flexShrink: 0,
            color: 'var(--color-primary)',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.15s ease',
          }}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: align === 'left' ? 0 : 'auto',
            right: align === 'right' ? 0 : 'auto',
            minWidth: isPill ? 170 : '100%',
            maxWidth: 'min(92vw, 340px)',
            maxHeight: 280,
            overflowY: 'auto',
            zIndex: 60,
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            padding: 6,
            boxShadow: '0 16px 36px rgba(15, 23, 42, 0.16)',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{
                  width: '100%',
                  minHeight: 38,
                  padding: '7px 10px',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  background: isSelected ? 'var(--color-primary-soft)' : 'transparent',
                  color: isSelected ? 'var(--color-primary-dark)' : 'var(--color-text)',
                  fontWeight: isSelected ? 700 : 500,
                  fontSize: '0.86rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                  {opt.badge && (
                    <span
                      style={{
                        padding: '1px 6px',
                        borderRadius: 'var(--radius-pill)',
                        background: isSelected ? 'var(--color-primary)' : 'var(--color-surface-subtle)',
                        color: isSelected ? '#FFFFFF' : 'var(--color-text-muted)',
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      {opt.badge}
                    </span>
                  )}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {opt.label}
                  </span>
                </span>
                {isSelected && (
                  <Check size={15} aria-hidden="true" style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
