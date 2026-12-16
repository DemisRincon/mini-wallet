import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "@jest/globals";

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button type="button" onClick={() => setCount((c) => c + 1)}>
      Enviado {count} veces
    </button>
  );
}

// Verifies the test toolchain itself: jsdom, React rendering, user-event and jest-dom matchers.
describe("test toolchain", () => {
  it("renders a component and reacts to user interaction", async () => {
    const user = userEvent.setup();
    render(<Counter />);

    const button = screen.getByRole("button", { name: "Enviado 0 veces" });
    await user.click(button);

    expect(button).toHaveTextContent("Enviado 1 veces");
  });
});
