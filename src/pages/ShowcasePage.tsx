import { useRef, useState } from "react";
import { Combobox, type ComboboxHandle, type ComboboxOption } from "../components/combobox";
import { FilteredList, type ListItem } from "../components/filtered-list";
import { Modal } from "../components/modal";
import { Tab, Tabs, TabsList, TabsPanel } from "../components/tabs";
import { useMediaQuery } from "../hooks";

const tabItems = [
  {
    value: "overview",
    label: "Overview",
    content:
      "This kit demonstrates advanced React hooks and composition patterns: compound components, portals, controlled/uncontrolled state, imperative handles, and deferred rendering.",
  },
  {
    value: "accessibility",
    label: "Accessibility",
    content:
      "The examples are keyboard-operable and use ARIA roles/relationships: tabs use tablist/tab/tabpanel semantics, the modal traps focus and restores it, and the combobox exposes active descendant and listbox state.",
  },
  {
    value: "hooks",
    label: "Hooks",
    content:
      "Custom hooks keep reusable behavior isolated: useOnClickOutside handles outside interaction, useMediaQuery tracks viewport changes, and useControllableState supports both controlled and uncontrolled components.",
  },
];

const cityOptions: ComboboxOption[] = [
  { value: "warsaw", label: "Warsaw", description: "Poland" },
  { value: "krakow", label: "Krakow", description: "Poland" },
  { value: "gdansk", label: "Gdansk", description: "Poland" },
  { value: "wroclaw", label: "Wroclaw", description: "Poland" },
  { value: "vilnius", label: "Vilnius", description: "Lithuania" },
  { value: "riga", label: "Riga", description: "Latvia" },
  { value: "tallinn", label: "Tallinn", description: "Estonia" },
  { value: "prague", label: "Prague", description: "Czechia" },
  { value: "vienna", label: "Vienna", description: "Austria" },
  { value: "berlin", label: "Berlin", description: "Germany" },
];

const categories = ["Hooks", "Patterns", "Testing", "Accessibility", "Performance"];

function buildCatalogItems(): ListItem[] {
  return Array.from({ length: 180 }, (_, index) => {
    const category = categories[index % categories.length];
    const number = index + 1;
    return {
      id: `item-${number}`,
      name: `${category} example ${number}`,
      category,
      description: `Sample entry ${number} used to keep the filtered list responsive while typing.`,
    };
  });
}

const catalogItems = buildCatalogItems();

export function ShowcasePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState("");
  const [controlledTab, setControlledTab] = useState("overview");
  const comboboxRef = useRef<ComboboxHandle>(null);
  const isCompact = useMediaQuery("(max-width: 720px)");

  return (
    <main className="page">
      <header className="page-header">
        <p className="page-eyebrow">React Hooks & Patterns</p>
        <h1>Component kit showcase</h1>
        <p className="page-lead">
          Reusable components built with compound composition, portals, refs, and modern React
          hooks.
        </p>
      </header>

      <div className="showcase-grid">
        <section className="panel" aria-labelledby="tabs-heading">
          <div className="panel-header">
            <h2 id="tabs-heading">Compound Tabs</h2>
            <p>Shared state through context, with keyboard navigation and controlled mode.</p>
          </div>

          <Tabs value={controlledTab} onValueChange={setControlledTab}>
            <TabsList ariaLabel="Showcase sections">
              {tabItems.map((item) => (
                <Tab key={item.value} value={item.value}>
                  {item.label}
                </Tab>
              ))}
            </TabsList>
            {tabItems.map((item) => (
              <TabsPanel key={item.value} value={item.value}>
                <p>{item.content}</p>
              </TabsPanel>
            ))}
          </Tabs>
          <p className="field-hint">
            Active tab (controlled): <strong>{controlledTab}</strong>
          </p>
        </section>

        <section className="panel" aria-labelledby="modal-heading">
          <div className="panel-header">
            <h2 id="modal-heading">Accessible Modal</h2>
            <p>Portal rendering, focus trap, ESC/click-outside close, and focus restore.</p>
          </div>
          <div className="button-row">
            <button type="button" className="button" onClick={() => setIsModalOpen(true)}>
              Open modal
            </button>
            <span className="status-pill">
              Layout: <strong>{isCompact ? "compact" : "wide"}</strong>
            </span>
          </div>

          <Modal
            open={isModalOpen}
            onOpenChange={setIsModalOpen}
            title="Keyboard-friendly modal"
            description="Focus stays inside while open. Closing returns focus to the trigger."
            footer={
              <button type="button" className="button" onClick={() => setIsModalOpen(false)}>
                Confirm
              </button>
            }
          >
            <p>
              This dialog is rendered with a React portal. It uses refs for focus management and
              closes on Escape or outside click.
            </p>
            <label className="field-label" htmlFor="modal-note">
              Example input
            </label>
            <input
              id="modal-note"
              className="combobox-input"
              type="text"
              placeholder="Focusable field"
            />
          </Modal>
        </section>

        <section className="panel" aria-labelledby="combobox-heading">
          <div className="panel-header">
            <h2 id="combobox-heading">Combobox / Autocomplete</h2>
            <p>Label wiring with useId, keyboard navigation, and an imperative handle.</p>
          </div>

          <Combobox
            ref={comboboxRef}
            label="Choose a city"
            options={cityOptions}
            value={selectedCity}
            onValueChange={setSelectedCity}
            placeholder="Start typing a city..."
          />

          <div className="button-row" style={{ marginTop: "12px" }}>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => comboboxRef.current?.focus()}
            >
              Focus input
            </button>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => comboboxRef.current?.reset()}
            >
              Reset
            </button>
            <span className="status-pill">
              Selected: <strong>{selectedCity || "none"}</strong>
            </span>
          </div>
        </section>

        <section className="panel" aria-labelledby="list-heading">
          <div className="panel-header">
            <h2 id="list-heading">Responsive filtered list</h2>
            <p>useDeferredValue and useTransition keep typing responsive while filtering.</p>
          </div>
          <FilteredList items={catalogItems} />
        </section>
      </div>
    </main>
  );
}
