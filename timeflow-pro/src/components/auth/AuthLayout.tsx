import type { ReactNode } from "react";

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold font-mono">
            T
          </div>
          <span className="font-semibold text-lg tracking-tight">Timeflow Pro</span>
        </div>

        <div className="rounded-lg border border-border bg-surface p-6 sm:p-8 shadow-soft animate-slide-up">
          <h1 className="text-xl font-semibold mb-1">{title}</h1>
          <p className="text-sm text-muted-foreground mb-6">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
