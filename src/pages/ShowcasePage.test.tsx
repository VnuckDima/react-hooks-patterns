import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ShowcasePage } from "./ShowcasePage";

describe("ShowcasePage", () => {
  it("renders showcase sections", () => {
    render(<ShowcasePage />);
    expect(screen.getByRole("heading", { name: "Component kit showcase" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Compound Tabs" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Accessible Modal" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Combobox / Autocomplete" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Responsive filtered list" })).toBeInTheDocument();
  });
});
