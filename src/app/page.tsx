// Temporary landing page while the wallet is being built. It is replaced by the
// redirect to /home (or /login) once authentication exists (Phase 5).
export default function Page() {
  return (
    <main className="app-container flex min-h-dvh flex-col justify-center gap-4">
      <p className="text-caption font-medium text-text-muted">Reto técnico · Spin by OXXO</p>
      <h1 className="text-display">Mini Wallet</h1>
      <p className="text-body text-text-muted">
        Estamos construyendo tu wallet: inicio de sesión, saldo, movimientos y envío de dinero.
      </p>
    </main>
  );
}
