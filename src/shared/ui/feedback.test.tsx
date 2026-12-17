import { describe, expect, it, jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "@/test/axe";
import { Alert } from "./alert";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import { ErrorState } from "./error-state";
import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
  it("is hidden from assistive technology and takes its size from className", () => {
    const { container } = render(<Skeleton className="h-6 w-32" />);
    const skeleton = container.firstElementChild;
    expect(skeleton).toHaveAttribute("aria-hidden", "true");
    expect(skeleton).toHaveClass("h-6", "w-32", "animate-pulse");
  });
});

describe("EmptyState", () => {
  it("shows a title, a description and an action", () => {
    render(
      <EmptyState
        title="Aún no tienes movimientos"
        description="Cuando envíes o recibas dinero, aparecerá aquí."
        action={<Button>Enviar dinero</Button>}
      />,
    );
    expect(screen.getByRole("heading", { name: "Aún no tienes movimientos" })).toBeInTheDocument();
    expect(screen.getByText("Cuando envíes o recibas dinero, aparecerá aquí.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Enviar dinero" })).toBeInTheDocument();
  });
});

describe("ErrorState", () => {
  it("is announced and has a default Spanish title", () => {
    render(<ErrorState />);
    expect(screen.getByRole("alert")).toHaveTextContent("Algo salió mal");
  });

  it("offers a retry when onRetry is given", async () => {
    const onRetry = jest.fn();
    render(<ErrorState description="No pudimos cargar tus movimientos." onRetry={onRetry} />);
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows the retry as busy while retrying", () => {
    render(<ErrorState onRetry={() => {}} retrying />);
    expect(screen.getByRole("button", { name: "Reintentar" })).toHaveAttribute("aria-busy", "true");
  });

  it("has no retry button without onRetry", () => {
    render(<ErrorState />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("Alert", () => {
  it.each([
    ["danger", "alert"],
    ["warning", "alert"],
    ["info", "status"],
    ["success", "status"],
  ] as const)("a %s alert uses role=%s", (tone, role) => {
    render(<Alert tone={tone} title="Título" />);
    expect(screen.getByRole(role)).toHaveTextContent("Título");
  });

  it("lets a warning that is there from the start use status instead of alert", () => {
    render(<Alert tone="warning" role="status" title="Error conocido" />);
    expect(screen.getByRole("status")).toHaveTextContent("Error conocido");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("renders a body under the title", () => {
    render(
      <Alert tone="danger" title="Saldo insuficiente">
        Tu saldo es de $120.00.
      </Alert>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Saldo insuficienteTu saldo es de $120.00.",
    );
  });
});

describe("feedback components", () => {
  it("have no accessibility violations", async () => {
    const { container } = render(
      <main>
        <Skeleton className="h-4 w-24" />
        <EmptyState title="Vacío" description="Nada por aquí." />
        <ErrorState onRetry={() => {}} />
        <Alert tone="info" title="Información" />
        <Alert tone="success" title="Listo">
          Se envió tu dinero.
        </Alert>
      </main>,
    );
    await expectNoAxeViolations(container);
  });
});
