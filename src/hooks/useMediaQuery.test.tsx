import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useMediaQuery } from "./useMediaQuery";

function Probe({ query }: { query: string }) {
  const matches = useMediaQuery(query);
  return <span data-testid="match">{matches ? "yes" : "no"}</span>;
}

describe("useMediaQuery", () => {
  it("returns matchMedia result", () => {
    window.matchMedia = ((query: string) =>
      ({
        matches: query.includes("max-width"),
        media: query,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      }) as MediaQueryList) as typeof window.matchMedia;

    render(<Probe query="(max-width: 720px)" />);
    expect(screen.getByTestId("match")).toHaveTextContent("yes");
  });
});
