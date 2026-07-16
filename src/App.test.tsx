// @vitest-environment jsdom

import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  vi.useFakeTimers();
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn().mockImplementation(() => ({
      matches: false,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

afterEach(() => {
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
});

describe("Before Bar One product flow", () => {
  it("detects the void, accepts the edition switch, and restores alignment", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /run structural check/i }));
    expect(screen.getByText(/running structural check/i)).toBeTruthy();

    act(() => vi.advanceTimersByTime(1700));

    expect(screen.getByText(/one route breaks at c/i)).toBeTruthy();
    expect(screen.getByText("8 BARS MISSING")).toBeTruthy();

    const editionLever = screen.getByRole("slider", {
      name: /switch horn in f edition/i,
    });
    fireEvent.change(editionLever, { target: { value: "100" } });
    fireEvent.pointerUp(editionLever, { target: { value: "100" } });

    expect(screen.getByText(/restoring the missing time/i)).toBeTruthy();
    act(() => vi.advanceTimersByTime(1200));

    expect(screen.getByText(/all parts arrive together/i)).toBeTruthy();
    expect(screen.getByText(/8 bars restored at c/i)).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /reset demonstration/i }),
    ).toBeTruthy();
  });
});
