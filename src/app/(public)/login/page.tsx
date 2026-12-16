import type { Metadata } from "next";

export const metadata: Metadata = { title: "Inicia sesión" };

// The form arrives in the next commit (#27).
export default function LoginPage() {
  return (
    <main className="app-container flex min-h-dvh flex-col justify-center gap-4">
      <h1 className="text-title">Inicia sesión</h1>
    </main>
  );
}
