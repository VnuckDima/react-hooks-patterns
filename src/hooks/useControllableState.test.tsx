import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { useControllableState } from "./useControllableState";

function Uncontrolled() {
  const [value, setValue] = useControllableState<string>({ defaultValue: "a" });
  return (
    <div>
      <span data-testid="value">{value}</span>
      <button type="button" onClick={() => setValue("b")}>
        Set B
      </button>
    </div>
  );
}

function Controlled() {
  const [value, setValue] = useControllableState<string>({
    value: "fixed",
    defaultValue: "a",
  });
  return (
    <div>
      <span data-testid="value">{value}</span>
      <button type="button" onClick={() => setValue("b")}>
        Set B
      </button>
    </div>
  );
}

describe("useControllableState", () => {
  it("updates internal state in uncontrolled mode", async () => {
    const user = userEvent.setup();
    render(<Uncontrolled />);
    expect(screen.getByTestId("value")).toHaveTextContent("a");
    await user.click(screen.getByRole("button", { name: "Set B" }));
    expect(screen.getByTestId("value")).toHaveTextContent("b");
  });

  it("uses controlled value when provided", async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    expect(screen.getByTestId("value")).toHaveTextContent("fixed");
    await user.click(screen.getByRole("button", { name: "Set B" }));
    expect(screen.getByTestId("value")).toHaveTextContent("fixed");
  });
});
