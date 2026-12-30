import { createContext, useContext, useId, useRef } from "react";
import type { KeyboardEvent, PropsWithChildren, ReactNode } from "react";
import { useControllableState } from "../../hooks/useControllableState";
import "./tabs.css";

interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
  baseId: string;
  orientation: "horizontal" | "vertical";
  registerTab: (value: string, element: HTMLButtonElement | null) => void;
  focusTabByOffset: (currentValue: string, offset: number) => void;
  focusTabByEdge: (edge: "first" | "last") => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(componentName: string): TabsContextValue {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error(`${componentName} must be used within <Tabs>.`);
  }
  return context;
}

function getEnabledTabs(order: string[], tabs: Map<string, HTMLButtonElement>): string[] {
  return order.filter((tabValue) => {
    const element = tabs.get(tabValue);
    return Boolean(element && !element.disabled);
  });
}

interface TabsProps extends PropsWithChildren {
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
}

export function Tabs({
  children,
  defaultValue,
  value,
  onValueChange,
  orientation = "horizontal",
}: TabsProps) {
  const [selectedValue, setSelectedValue] = useControllableState({
    value,
    defaultValue: defaultValue ?? "",
    onChange: onValueChange,
  });
  const baseId = useId();
  const tabsRef = useRef(new Map<string, HTMLButtonElement>());
  const orderRef = useRef<string[]>([]);

  const registerTab = (tabValue: string, element: HTMLButtonElement | null) => {
    if (element) {
      tabsRef.current.set(tabValue, element);
      if (!orderRef.current.includes(tabValue)) {
        orderRef.current.push(tabValue);
      }
      return;
    }
    tabsRef.current.delete(tabValue);
    orderRef.current = orderRef.current.filter((item) => item !== tabValue);
  };

  const focusTabByIndex = (index: number) => {
    const values = getEnabledTabs(orderRef.current, tabsRef.current);
    if (values.length === 0) {
      return;
    }
    const normalizedIndex = (index + values.length) % values.length;
    const nextValue = values[normalizedIndex];
    tabsRef.current.get(nextValue)?.focus();
    setSelectedValue(nextValue);
  };

  const focusTabByOffset = (currentValue: string, offset: number) => {
    const values = getEnabledTabs(orderRef.current, tabsRef.current);
    const currentIndex = values.indexOf(currentValue);
    if (currentIndex === -1) {
      return;
    }
    focusTabByIndex(currentIndex + offset);
  };

  const focusTabByEdge = (edge: "first" | "last") => {
    const values = getEnabledTabs(orderRef.current, tabsRef.current);
    if (values.length === 0) {
      return;
    }
    focusTabByIndex(edge === "first" ? 0 : values.length - 1);
  };

  const contextValue: TabsContextValue = {
    value: selectedValue,
    setValue: setSelectedValue,
    baseId,
    orientation,
    registerTab,
    focusTabByOffset,
    focusTabByEdge,
  };

  return (
    <TabsContext.Provider value={contextValue}>
      <div className="tabs" data-orientation={orientation}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

interface TabsListProps extends PropsWithChildren {
  ariaLabel: string;
}

export function TabsList({ children, ariaLabel }: TabsListProps) {
  const { orientation } = useTabsContext("TabsList");
  return (
    <div role="tablist" aria-label={ariaLabel} aria-orientation={orientation} className="tabs-list">
      {children}
    </div>
  );
}

interface TabProps {
  value: string;
  children: ReactNode;
  disabled?: boolean;
}

export function Tab({ value, children, disabled = false }: TabProps) {
  const {
    value: selectedValue,
    setValue,
    baseId,
    registerTab,
    focusTabByOffset,
    focusTabByEdge,
  } = useTabsContext("Tab");
  const isSelected = selectedValue === value;
  const tabId = `${baseId}-tab-${value}`;
  const panelId = `${baseId}-panel-${value}`;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        focusTabByOffset(value, 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        focusTabByOffset(value, -1);
        break;
      case "Home":
        event.preventDefault();
        focusTabByEdge("first");
        break;
      case "End":
        event.preventDefault();
        focusTabByEdge("last");
        break;
      default:
        break;
    }
  };

  return (
    <button
      ref={(element) => registerTab(value, element)}
      id={tabId}
      role="tab"
      type="button"
      aria-selected={isSelected}
      aria-controls={panelId}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      tabIndex={isSelected ? 0 : -1}
      className={isSelected ? "tab tab-selected" : "tab"}
      onClick={() => {
        if (!disabled) {
          setValue(value);
        }
      }}
      onKeyDown={handleKeyDown}
    >
      {children}
    </button>
  );
}

interface TabsPanelProps extends PropsWithChildren {
  value: string;
}

export function TabsPanel({ value, children }: TabsPanelProps) {
  const { value: selectedValue, baseId } = useTabsContext("TabsPanel");
  const isSelected = selectedValue === value;
  const tabId = `${baseId}-tab-${value}`;
  const panelId = `${baseId}-panel-${value}`;

  return (
    <div
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      hidden={!isSelected}
      tabIndex={0}
      className="tabs-panel"
    >
      {isSelected ? children : null}
    </div>
  );
}
