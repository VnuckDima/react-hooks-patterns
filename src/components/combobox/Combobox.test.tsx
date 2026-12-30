import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { createRef } from "react";
import { Combobox, type ComboboxHandle } from "./Combobox";

const options = [
  { value: "apple", label: "Apple", description: "Fruit" },
  { value: "apricot", label: "Apricot", description: "Fruit" },
  { value: "banana", label: "Banana", description: "Fruit" },
];

describe("Combobox", () => {
  it("filters options and selects with keyboard", async () => {
    const user = userEvent.setup();
    render(<Combobox label="Fruit" options={options} placeholder="Pick fruit" />);

    const input = screen.getByRole("combobox", { name: "Fruit" });
    await user.click(input);
    await user.type(input, "ap");

    expect(screen.getByRole("option", { name: /Apple/ })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Apricot/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Banana/ })).not.toBeInTheDocument();

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");

    expect(input).toHaveValue("Apricot");
    expect(screen.getByText(/Selected value:/)).toHaveTextContent("apricot");
  });

  it("exposes imperative focus and reset", async () => {
    const user = userEvent.setup();
    const ref = createRef<ComboboxHandle>();
    render(<Combobox ref={ref} label="Fruit" options={options} />);

    const input = screen.getByRole("combobox", { name: "Fruit" });
    ref.current?.focus();
    expect(input).toHaveFocus();

    await user.click(input);
    await user.type(input, "ban");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");
    expect(input).toHaveValue("Banana");

    ref.current?.reset();
    await waitFor(() => {
      expect(input).toHaveValue("");
      expect(screen.getByText(/Selected value:/)).toHaveTextContent("none");
    });
  });
});
