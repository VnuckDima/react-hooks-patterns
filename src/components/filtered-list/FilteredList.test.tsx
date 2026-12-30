import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FilteredList } from "./FilteredList";

const items = [
  { id: "1", name: "useOnClickOutside", category: "Hooks", description: "Outside clicks" },
  { id: "2", name: "Compound Tabs", category: "Patterns", description: "Composition" },
  { id: "3", name: "Modal focus trap", category: "Accessibility", description: "Keyboard support" },
];

describe("FilteredList", () => {
  it("filters items by query and category", async () => {
    const user = userEvent.setup();
    render(<FilteredList items={items} />);

    expect(screen.getByText("useOnClickOutside")).toBeInTheDocument();
    expect(screen.getByText("Compound Tabs")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Filter items"), "modal");
    expect(screen.getByText("Modal focus trap")).toBeInTheDocument();
    expect(screen.queryByText("useOnClickOutside")).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText("Filter items"));
    await user.selectOptions(screen.getByLabelText("Category"), "Hooks");
    expect(screen.getByText("useOnClickOutside")).toBeInTheDocument();
    expect(screen.queryByText("Compound Tabs")).not.toBeInTheDocument();
  });
});
