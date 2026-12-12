'use client';

import { ChevronDown, Search, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useMenu } from './use-menu';

/** Search box that applies as you type; `value` is the one in the URL. */
export function SearchField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  const sent = useRef(value);

  // A change that did not come from typing here (Bỏ lọc, back button) replaces the text.
  useEffect(() => {
    if (value !== sent.current) {
      sent.current = value;
      setText(value);
    }
  }, [value]);

  return (
    <label className="sp-search max-md:h-11! max-md:max-w-none!">
      <Search size={16} aria-hidden="true" />
      <input
        type="search"
        placeholder={placeholder}
        aria-label={label}
        value={text}
        className="max-md:text-base"
        onChange={(e) => {
          setText(e.target.value);
          sent.current = e.target.value;
          onChange(e.target.value);
        }}
      />
    </label>
  );
}

/** A quick filter that is either on or off. */
export function FilterChip({
  pressed,
  onToggle,
  children,
}: {
  pressed: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" className="sp-chip" aria-pressed={pressed} onClick={onToggle}>
      {children}
    </button>
  );
}

/** A quick filter with one value out of a list, picked in a menu. */
export function ChipMenu({
  label,
  value,
  allLabel,
  options,
  onChange,
}: {
  label: string;
  value: string;
  /** Text of the choice that means no filter. */
  allLabel: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const menu = useMenu();
  const choices = [{ value: '', label: allLabel }, ...options];
  const current = choices.find((c) => c.value === value) ?? choices[0]!;
  return (
    <div className="relative">
      <button
        ref={menu.triggerRef}
        type="button"
        className="sp-chip"
        aria-pressed={value !== ''}
        aria-haspopup="menu"
        aria-expanded={menu.open}
        onClick={() => menu.setOpen((v) => !v)}
        onKeyDown={menu.onTriggerKeyDown}
      >
        {label} <span className="sp-chip__value">{current.label}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {menu.open && (
        <div
          ref={menu.menuRef}
          className="sp-menu absolute top-[calc(100%+4px)] left-0 z-30"
          role="menu"
          aria-label={label}
          onKeyDown={menu.onKeyDown}
        >
          {choices.map((choice) => (
            <button
              key={choice.value}
              type="button"
              role="menuitemradio"
              aria-checked={choice.value === value}
              className="sp-menu__item"
              onClick={() => {
                menu.close();
                onChange(choice.value);
              }}
            >
              {choice.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Filters that are on, as chips with a ✕, under the search box on phones. */
export function ActiveFilters({
  items,
  trailing,
}: {
  items: { key: string; label: string; onRemove: () => void }[];
  /** First in the row: the button that opens the filter sheet. */
  trailing?: ReactNode;
}) {
  return (
    <div className="sp-chips">
      {trailing}
      {items.map((item) => (
        <span key={item.key} className="sp-chip sp-chip--removable">
          {item.label}
          <button
            type="button"
            className="sp-chip__remove"
            aria-label={`Bỏ lọc ${item.label}`}
            onClick={item.onRemove}
          >
            <X aria-hidden="true" />
          </button>
        </span>
      ))}
    </div>
  );
}

/** Number on the "Bộ lọc" button. */
export function Count({ value, className }: { value: number; className?: string }) {
  return value > 0 ? <span className={cn('sp-count', className)}>{value}</span> : null;
}

/** A quick filter with several values out of a list, ticked in a menu; the menu stays open. */
export function MultiChipMenu({
  label,
  values,
  allLabel,
  manyLabel,
  options,
  onChange,
}: {
  label: string;
  values: string[];
  /** Text when nothing is ticked, which means no filter. */
  allLabel: string;
  /** Text when two or more are ticked. */
  manyLabel: (count: number) => string;
  options: { value: string; label: string }[];
  onChange: (values: string[]) => void;
}) {
  const menu = useMenu();
  const text =
    values.length === 0
      ? allLabel
      : values.length === 1
        ? (options.find((o) => o.value === values[0])?.label ?? values[0]!)
        : manyLabel(values.length);
  return (
    <div className="relative">
      <button
        ref={menu.triggerRef}
        type="button"
        className="sp-chip"
        aria-pressed={values.length > 0}
        aria-haspopup="menu"
        aria-expanded={menu.open}
        onClick={() => menu.setOpen((v) => !v)}
        onKeyDown={menu.onTriggerKeyDown}
      >
        {label} <span className="sp-chip__value">{text}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {menu.open && (
        <div
          ref={menu.menuRef}
          className="sp-menu absolute top-[calc(100%+4px)] left-0 z-30"
          role="menu"
          aria-label={label}
          onKeyDown={menu.onKeyDown}
        >
          {options.map((option) => {
            const checked = values.includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                role="menuitemcheckbox"
                aria-checked={checked}
                className="sp-menu__item"
                onClick={() =>
                  onChange(
                    checked ? values.filter((v) => v !== option.value) : [...values, option.value],
                  )
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * A date-range chip: ready-made ranges in a menu, and "Chọn ngày" that opens a small box with two
 * dates and "Áp dụng". `value` is a preset's value, or `custom` for the chosen dates.
 */
export function DateRangeChip({
  label,
  value,
  valueText,
  presets,
  customLabel,
  from,
  to,
  max,
  onPreset,
  onCustom,
}: {
  label: string;
  value: string;
  /** What the chip shows: the preset's label, or the dates for `custom`. */
  valueText: string;
  presets: { value: string; label: string }[];
  customLabel: string;
  /** The dates the box starts with, `YYYY-MM-DD`. */
  from: string;
  to: string;
  /** Latest date that can be picked, `YYYY-MM-DD`. */
  max: string;
  onPreset: (value: string) => void;
  onCustom: (from: string, to: string) => void;
}) {
  const menu = useMenu();
  const [picking, setPicking] = useState(false);
  const [draft, setDraft] = useState({ from, to });
  const boxRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!picking) return;
    firstRef.current?.focus();
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!boxRef.current?.contains(target) && !menu.triggerRef.current?.contains(target)) {
        setPicking(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [picking, menu.triggerRef]);

  const valid = draft.from !== '' && draft.to !== '' && draft.from <= draft.to;
  const choices = [...presets, { value: 'custom', label: customLabel }];

  return (
    <div className="relative">
      <button
        ref={menu.triggerRef}
        type="button"
        className="sp-chip"
        aria-pressed={true}
        aria-haspopup="menu"
        aria-expanded={menu.open || picking}
        onClick={() => {
          setPicking(false);
          menu.setOpen((v) => !v);
        }}
        onKeyDown={menu.onTriggerKeyDown}
      >
        {label} <span className="sp-chip__value">{valueText}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      {menu.open && (
        <div
          ref={menu.menuRef}
          className="sp-menu absolute top-[calc(100%+4px)] left-0 z-30"
          role="menu"
          aria-label={label}
          onKeyDown={menu.onKeyDown}
        >
          {choices.map((choice) => (
            <button
              key={choice.value}
              type="button"
              role="menuitemradio"
              aria-checked={choice.value === value}
              className="sp-menu__item"
              onClick={() => {
                menu.close(choice.value !== 'custom');
                if (choice.value === 'custom') {
                  setDraft({ from, to });
                  setPicking(true);
                } else onPreset(choice.value);
              }}
            >
              {choice.label}
            </button>
          ))}
        </div>
      )}
      {picking && (
        <div
          ref={boxRef}
          className="sp-menu absolute top-[calc(100%+4px)] left-0 z-30 flex flex-col gap-(--space-3) p-(--space-4)"
          role="dialog"
          aria-label={customLabel}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              setPicking(false);
              menu.triggerRef.current?.focus();
            }
          }}
        >
          <label className="sp-field">
            <span className="sp-field__label">Từ ngày</span>
            <input
              ref={firstRef}
              type="date"
              value={draft.from}
              max={max}
              onChange={(e) => setDraft({ ...draft, from: e.target.value })}
            />
          </label>
          <label className="sp-field">
            <span className="sp-field__label">Đến ngày</span>
            <input
              type="date"
              value={draft.to}
              max={max}
              onChange={(e) => setDraft({ ...draft, to: e.target.value })}
            />
          </label>
          <button
            type="button"
            className="sp-btn sp-btn--primary"
            disabled={!valid}
            onClick={() => {
              setPicking(false);
              onCustom(draft.from, draft.to);
            }}
          >
            Áp dụng
          </button>
        </div>
      )}
    </div>
  );
}
