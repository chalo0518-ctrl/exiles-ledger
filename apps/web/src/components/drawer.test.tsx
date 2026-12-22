import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { expect, it, vi } from "vitest";
import SectionBookmarks from "./SectionBookmarks.tsx";

it("opens compact bookmarks on demand and dismisses on Escape and navigation", async () => {
  const media = Object.assign(new EventTarget(), { matches: true });
  vi.stubGlobal("matchMedia", () => media);
  try {
    const user = userEvent.setup();
    render(<MemoryRouter><SectionBookmarks /></MemoryRouter>);
    const toggle = screen.getByRole("button", { name: "展開書籤" });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(document.body.style.overflow).not.toBe("hidden");
    const curtain = document.querySelector(".bookmark-curtain");
    expect(curtain).not.toBeNull();
    await user.click(curtain!);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    await user.keyboard("{Escape}");
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    await user.click(screen.getByRole("link", { name: "首頁" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    media.matches = false;
    act(() => { media.dispatchEvent(new Event("change")); });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(document.querySelector(".bookmark-curtain")).toBeNull();
    await user.click(toggle);
    await user.click(toggle);
    expect(document.querySelector(".bookmark-curtain")).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});
