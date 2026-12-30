import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useControllableState } from "../../hooks/useControllableState";
import { useOnClickOutside } from "../../hooks/useOnClickOutside";
import "./combobox.css";

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
}

export interface ComboboxHandle {
  focus: () => void;
  reset: () => void;
}

interface ComboboxProps {
  label: string;
  options: ComboboxOption[];
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export const Combobox = forwardRef<ComboboxHandle, ComboboxProps>(function Combobox(
  { label, options, placeholder = "Search...", value, defaultValue = "", onValueChange },
  ref,
) {
  const [selectedValue, setSelectedValue] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const selectedOption = options.find((option) => option.value === selectedValue) ?? null;
  const [inputValue, setInputValue] = useState(selectedOption?.label ?? "");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const descriptionId = useId();
  const inputId = useId();

  const filteredOptions = options.filter((option) => {
    const query = inputValue.trim().toLowerCase();
    if (!query) {
      return true;
    }
    return (
      option.label.toLowerCase().includes(query) ||
      option.value.toLowerCase().includes(query) ||
      (option.description?.toLowerCase().includes(query) ?? false)
    );
  });

  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        inputRef.current?.focus();
      },
      reset: () => {
        setSelectedValue("");
        setInputValue("");
        setActiveIndex(-1);
        setIsOpen(false);
      },
    }),
    [setSelectedValue],
  );

  useOnClickOutside(rootRef, () => setIsOpen(false), isOpen);

  useEffect(() => {
    if (!isOpen) {
      setActiveIndex(-1);
      return;
    }
    setActiveIndex(filteredOptions.length > 0 ? 0 : -1);
  }, [isOpen, inputValue, filteredOptions.length]);

  const selectOption = (option: ComboboxOption) => {
    setSelectedValue(option.value);
    setInputValue(option.label);
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const moveActive = (direction: 1 | -1) => {
    if (filteredOptions.length === 0) {
      return;
    }
    setIsOpen(true);
    setActiveIndex((current) => {
      if (current === -1) {
        return direction === 1 ? 0 : filteredOptions.length - 1;
      }
      return (current + direction + filteredOptions.length) % filteredOptions.length;
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveActive(-1);
        break;
      case "Enter":
        if (isOpen && activeIndex >= 0 && filteredOptions[activeIndex]) {
          event.preventDefault();
          selectOption(filteredOptions[activeIndex]);
        }
        break;
      case "Escape":
        if (isOpen) {
          event.preventDefault();
          setIsOpen(false);
          setActiveIndex(-1);
        }
        break;
      case "Home":
        if (isOpen && filteredOptions.length > 0) {
          event.preventDefault();
          setActiveIndex(0);
        }
        break;
      case "End":
        if (isOpen && filteredOptions.length > 0) {
          event.preventDefault();
          setActiveIndex(filteredOptions.length - 1);
        }
        break;
      default:
        break;
    }
  };

  const activeOption = activeIndex >= 0 ? filteredOptions[activeIndex] : undefined;
  const activeDescendant = activeOption ? `${listId}-option-${activeOption.value}` : undefined;

  return (
    <div ref={rootRef} className="combobox">
      <label className="field-label" htmlFor={inputId}>
        {label}
      </label>
      <div className="combobox-input-wrap">
        <input
          ref={inputRef}
          id={inputId}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-activedescendant={activeDescendant}
          aria-describedby={descriptionId}
          className="combobox-input"
          value={inputValue}
          placeholder={placeholder}
          onChange={(event) => {
            setInputValue(event.target.value);
            setIsOpen(true);
            if (selectedValue) {
              setSelectedValue("");
            }
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          className="combobox-toggle"
          aria-label={isOpen ? "Close options" : "Open options"}
          aria-controls={listId}
          aria-expanded={isOpen}
          onClick={() => {
            setIsOpen((current) => !current);
            inputRef.current?.focus();
          }}
        >
          {isOpen ? "▲" : "▼"}
        </button>
      </div>
      <p id={descriptionId} className="field-hint">
        Use Arrow keys to navigate, Enter to select, Escape to close.
      </p>

      {isOpen ? (
        <ul id={listId} role="listbox" className="combobox-listbox">
          {filteredOptions.length === 0 ? (
            <li className="combobox-empty" role="status" aria-live="polite">
              No matches
            </li>
          ) : (
            filteredOptions.map((option, index) => {
              const isActive = index === activeIndex;
              const isSelected = option.value === selectedValue;
              return (
                <li
                  key={option.value}
                  id={`${listId}-option-${option.value}`}
                  role="option"
                  aria-selected={isSelected}
                  className={isActive ? "combobox-option is-active" : "combobox-option"}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectOption(option)}
                >
                  <span className="combobox-option-label">{option.label}</span>
                  {option.description ? (
                    <span className="combobox-option-description">{option.description}</span>
                  ) : null}
                </li>
              );
            })
          )}
        </ul>
      ) : null}

      <div className="combobox-value" aria-live="polite">
        Selected value: <strong>{selectedValue || "none"}</strong>
      </div>
    </div>
  );
});
