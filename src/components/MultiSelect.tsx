import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { ChevronDown, Search, Check } from "lucide-react";
import "./MultiSelect.css";

interface MultiSelectProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  formatOption?: (value: string) => string;
  disabled?: boolean;
}

export function MultiSelect({
  label,
  options,
  selected,
  onChange,
  formatOption,
  disabled = false,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  useEffect(() => {
    if (open && searchRef.current) {
      searchRef.current.focus();
    }
  }, [open]);

  const filtered = useMemo(() => {
    if (!search) return options;
    const q = search.toLowerCase();
    return options.filter((o) => o.toLowerCase().includes(q));
  }, [options, search]);

  const toggle = useCallback(
    (value: string) => {
      if (selected.includes(value)) {
        onChange(selected.filter((v) => v !== value));
      } else {
        onChange([...selected, value]);
      }
    },
    [selected, onChange]
  );

  const handleClear = useCallback(() => {
    onChange([]);
  }, [onChange]);

  const display = (v: string) => (formatOption ? formatOption(v) : v || "(core)");

  const hasValue = selected.length > 0;

  return (
    <div className={`multi-select${disabled ? " multi-select--disabled" : ""}`} ref={rootRef}>
      <button
        className={`multi-select__trigger${open ? " multi-select__trigger--open" : ""}${hasValue ? " multi-select__trigger--has-value" : ""}`}
        onClick={() => {
          if (disabled) return;
          setOpen(!open);
          if (open) setSearch("");
        }}
        type="button"
        disabled={disabled}
      >
        <span className={`multi-select__label${hasValue ? " multi-select__label--active" : ""}`}>
          {hasValue
            ? selected.map(display).join(", ")
            : label}
        </span>
        {hasValue && <span className="multi-select__badge">{selected.length}</span>}
        <ChevronDown
          size={14}
          className={`multi-select__chevron${open ? " multi-select__chevron--open" : ""}`}
        />
      </button>

      {open && (
        <div className="multi-select__dropdown">
          <div className="multi-select__search">
            <Search size={14} className="multi-select__search-icon" />
            <input
              ref={searchRef}
              type="text"
              className="multi-select__search-input"
              placeholder="Поиск..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="multi-select__list">
            {filtered.length === 0 ? (
              <div className="multi-select__empty">Нет совпадений</div>
            ) : (
              filtered.map((opt) => {
                const isSelected = selected.includes(opt);
                return (
                  <div
                    key={opt}
                    className={`multi-select__option${isSelected ? " multi-select__option--selected" : ""}`}
                    onClick={() => toggle(opt)}
                  >
                    <span
                      className={`multi-select__checkbox${isSelected ? " multi-select__checkbox--checked" : ""}`}
                    >
                      {isSelected && <Check size={12} strokeWidth={3} color="#fff" />}
                    </span>
                    <span className="multi-select__option-label">{display(opt)}</span>
                  </div>
                );
              })
            )}
          </div>

          {(hasValue || filtered.length > 0) && (
            <div className="multi-select__footer">
              {hasValue ? (
                <button className="multi-select__clear" onClick={handleClear} type="button">
                  Сбросить
                </button>
              ) : (
                <span />
              )}
              <span className="multi-select__count">
                {filtered.length} / {options.length}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
