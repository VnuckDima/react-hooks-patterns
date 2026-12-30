import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renders showcase page", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "Component kit showcase" })).toBeInTheDocument();
  });
});
