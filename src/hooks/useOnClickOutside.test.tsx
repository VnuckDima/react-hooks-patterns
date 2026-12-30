import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { useRef } from "react";
import { useOnClickOutside } from "./useOnClickOutside";

function Harness({ onOutside }: { onOutside: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useOnClickOutside(ref, onOutside);
  return (
    <div>
      <div ref={ref} data-testid="inside">
        <button type="button">Inside</button>
      </div>
      <button type="button">Outside</button>
    </div>
  );
}

describe("useOnClickOutside", () => {
  it("calls handler for outside clicks only", async () => {
    const user = userEvent.setup();
    const onOutside = vi.fn();
    render(<Harness onOutside={onOutside} />);

    await user.click(screen.getByRole("button", { name: "Inside" }));
    expect(onOutside).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(onOutside).toHaveBeenCalledTimes(1);
  });
});
