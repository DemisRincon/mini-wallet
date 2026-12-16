// Temporary landing page while the wallet is being built. It is replaced by the
// redirect to /home (or /login) once authentication exists (Phase 5).
export default function Page() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 px-6">
      <p className="text-sm font-medium text-neutral-500">Reto técnico · Spin by OXXO</p>
      <h1 className="text-3xl font-semibold tracking-tight">Mini Wallet</h1>
      <p className="text-base text-neutral-600 dark:text-neutral-400">
        Estamos construyendo tu wallet: inicio de sesión, saldo, movimientos y envío de dinero.
      </p>
    </main>
  );
}
