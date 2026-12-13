import React, { useEffect, useRef, useState } from 'react';
import { Check, Wind } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CompanionId } from '../../types';

const COMPANION_OPTIONS: {
  id: CompanionId;
  label: string;
  description: string;
  shortLabel: string;
}[] = [
  {
    id: 'shin',
    label: 'Shin cầm gối',
    description: 'Đi dạo quanh màn hình & theo chuột',
    shortLabel: 'Shin',
  },
  {
    id: 'doraemon',
    label: 'Doraemon chong chóng tre',
    description: 'Bay lượn khắp màn hình & theo chuột',
    shortLabel: 'Doraemon',
  },
];

export const CompanionControl: React.FC = () => {
  const { state, updateSettings } = useApp();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isEnabled = state.settings.showDragon;
  const activeId: CompanionId =
    state.settings.companionCharacter === 'doraemon' ? 'doraemon' : 'shin';
  const currentOption =
    COMPANION_OPTIONS.find((c) => c.id === activeId) ?? COMPANION_OPTIONS[0];

  useEffect(() => {
    if (!open) return;

    const handleMouseDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full h-9 flex items-center justify-between px-3 rounded-lg text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Wind
            className={`w-4 h-4 shrink-0 ${
              isEnabled ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
            }`}
          />
          <span className="truncate">Bạn đồng hành</span>
        </span>
        <span className="flex items-center gap-1.5 text-xs font-mono shrink-0">
          {isEnabled ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--positive)]" />
              <span className="text-[var(--accent)]">{currentOption.shortLabel}</span>
            </>
          ) : (
            <span className="text-[var(--text-muted)]">Tắt</span>
          )}
        </span>
      </button>

      {open && (
        <div
          className="absolute bottom-full left-0 right-0 mb-2 z-50 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-3 space-y-2.5"
          style={{ boxShadow: 'var(--shadow-float)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-hairline)]">
            <span className="text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
              Chọn nhân vật
            </span>
            <button
              type="button"
              onClick={() => updateSettings({ showDragon: !isEnabled })}
              className={`h-7 px-2.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isEnabled
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40'
                  : 'ui-btn-primary'
              }`}
            >
              {isEnabled ? 'Đang bật' : 'Bật lên'}
            </button>
          </div>

          {/* Character Options */}
          <div className="space-y-1.5">
            {COMPANION_OPTIONS.map((item) => {
              const isSelected = activeId === item.id;
              const isActive = isSelected && isEnabled;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    updateSettings({
                      companionCharacter: item.id,
                      showDragon: true,
                    })
                  }
                  className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isActive
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : isSelected
                      ? 'border-[var(--border-strong)] bg-[var(--bg-raised)]'
                      : 'border-transparent hover:bg-[var(--bg-raised)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div
                      className={`text-xs font-medium truncate ${
                        isActive ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {item.label}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)] truncate">
                      {item.description}
                    </div>
                  </div>
                  {isSelected && (
                    <Check
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
