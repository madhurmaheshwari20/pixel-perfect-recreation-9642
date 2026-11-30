import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RakshaButton } from "@/components/raksha/RakshaButton";

afterEach(cleanup);

describe("Raksha activation", () => {
  it("activates on pointer release even when no synthetic click arrives", () => {
    const onTap = vi.fn();
    render(<RakshaButton state="idle" onTap={onTap} />);
    const shield = screen.getAllByRole("button")[0];
    if (!shield) throw new Error("Shield missing");
    fireEvent.pointerDown(shield);
    fireEvent.pointerUp(shield);
    expect(onTap).toHaveBeenCalledTimes(1);
    fireEvent.click(shield, { detail: 1 });
    expect(onTap).toHaveBeenCalledTimes(1);
  });

  it("does not activate a cancelled touch", () => {
    const onTap = vi.fn();
    render(<RakshaButton state="idle" onTap={onTap} />);
    const shield = screen.getAllByRole("button")[0];
    if (!shield) throw new Error("Shield missing");
    fireEvent.pointerDown(shield);
    fireEvent.pointerCancel(shield);
    fireEvent.pointerUp(shield);
    expect(onTap).not.toHaveBeenCalled();
  });

  it("supports keyboard activation and tapping the status label", () => {
    const onTap = vi.fn();
    render(<RakshaButton state="idle" onTap={onTap} />);
    const [shield, status] = screen.getAllByRole("button");
    if (!shield || !status) throw new Error("Activation targets missing");
    fireEvent.keyDown(shield, { key: "Enter" });
    fireEvent.click(shield, { detail: 0 });
    expect(onTap).toHaveBeenCalledTimes(1);
    fireEvent.click(status);
    expect(onTap).toHaveBeenCalledTimes(2);
  });
});