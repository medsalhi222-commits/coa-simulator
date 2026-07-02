import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../App";

describe("App (render smoke test)", () => {
  it("mounts without throwing and shows the seeded accounts and default CREATE tab", () => {
    render(<App />);
    expect(screen.getByText("FinMate — Chart of Accounts Simulator")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Cash and Equivalents/ })).toBeInTheDocument();
    expect(screen.getByText("REGISTER NEW GENERAL LEDGER NODE")).toBeInTheDocument();
  });

  it("switches to every tab without throwing", () => {
    render(<App />);
    const tabs = [
      ["tab-btn-CREATE", "REGISTER NEW GENERAL LEDGER NODE"],
      ["tab-btn-REPARENT", "HIERARCHY SHIFT ENGINE (RE-PARENTING)"],
      ["tab-btn-STATUS_TRANSITION", "TRANSITION ACCOUNTS STATE LIFECYCLE"],
      ["tab-btn-EDIT", "OPERATING METADATA ADJUSTMENTS"],
      ["tab-btn-POSTING", "SIMULATE GENERAL JOURNAL ENTRY POSTING"]
    ] as const;

    for (const [buttonId, expectedHeading] of tabs) {
      fireEvent.click(document.getElementById(buttonId)!);
      expect(screen.getByText(expectedHeading)).toBeInTheDocument();
    }
  });

  it("runs the CREATE flow end-to-end through the real UI and shows a result", () => {
    render(<App />);

    fireEvent.change(document.getElementById("input-create-code")!, { target: { value: "700100" } });
    fireEvent.change(document.getElementById("input-create-name")!, { target: { value: "Consulting Revenue" } });
    fireEvent.click(document.getElementById("submit-simulate-btn")!);

    expect(screen.getByText("ACCOUNT MASTER RECORD COMMITTED")).toBeInTheDocument();
  });

  it("blocks an unauthorized action through the real UI (GL_Accountant creating an Active account)", () => {
    render(<App />);

    fireEvent.change(document.getElementById("operator-role-select")!, { target: { value: "GL_Accountant" } });
    fireEvent.change(document.getElementById("input-create-code")!, { target: { value: "700200" } });
    fireEvent.change(document.getElementById("input-create-name")!, { target: { value: "Blocked Account" } });
    fireEvent.change(document.getElementById("input-create-status")!, { target: { value: "Active" } });
    fireEvent.click(document.getElementById("submit-simulate-btn")!);

    expect(screen.getByText("AUTHORIZATION REJECTED")).toBeInTheDocument();
  });
});
