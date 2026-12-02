import { cn } from "@/lib/utils";

export function GreenBox({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "my-6 rounded-xl border border-[var(--md-sys-color-primary)]/40 bg-[color-mix(in_srgb,var(--md-sys-color-primary)_14%,transparent)] p-4",
        className
      )}
    >
      {title ? <p className="mb-2 font-semibold text-[var(--md-sys-color-primary)]">{title}</p> : null}
      <div className="text-sm leading-relaxed [&_p]:mt-2">{children}</div>
    </div>
  );
}

export function Note({
  title = "Not",
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <aside
      className="my-6 rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] p-4"
      aria-label={title}
    >
      <p className="mb-2 text-sm font-semibold">{title}</p>
      <div className="text-sm text-[var(--md-sys-color-on-surface-variant)] [&_p]:mt-2">
        {children}
      </div>
    </aside>
  );
}

export function Warning({
  title = "Dikkat",
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <aside
      className="my-6 rounded-xl border border-[var(--md-sys-color-error)]/50 bg-[color-mix(in_srgb,var(--md-sys-color-error)_12%,transparent)] p-4"
      role="note"
    >
      <p className="mb-2 text-sm font-semibold text-[var(--md-sys-color-error)]">{title}</p>
      <div className="text-sm [&_p]:mt-2">{children}</div>
    </aside>
  );
}

export function Compare({
  leftTitle,
  rightTitle,
  left,
  right,
}: {
  leftTitle: string;
  rightTitle: string;
  left: React.ReactNode;
  right: React.ReactNode;
}) {
  return (
    <div className="my-6 grid gap-3 md:grid-cols-2">
      <div className="rounded-xl border border-[var(--md-sys-color-outline)] p-4">
        <p className="mb-2 text-sm font-semibold">{leftTitle}</p>
        <div className="text-sm">{left}</div>
      </div>
      <div className="rounded-xl border border-[var(--md-sys-color-outline)] p-4">
        <p className="mb-2 text-sm font-semibold">{rightTitle}</p>
        <div className="text-sm">{right}</div>
      </div>
    </div>
  );
}

/** Quiz/Exercise yer tutucuları — Faz 4 motoruna bağlanacak */
export function Quiz({ id }: { id?: string }) {
  return (
    <div className="my-6 rounded-xl border border-dashed border-[var(--md-sys-color-outline)] p-4 text-sm text-[var(--md-sys-color-on-surface-variant)]">
      Quiz {id ? `(${id})` : ""} — Faz 4’te etkinleşecek.
    </div>
  );
}

export function Exercise({ id }: { id?: string }) {
  return (
    <div className="my-6 rounded-xl border border-dashed border-[var(--md-sys-color-outline)] p-4 text-sm text-[var(--md-sys-color-on-surface-variant)]">
      Egzersiz {id ? `(${id})` : ""} — Faz 4’te etkinleşecek.
    </div>
  );
}
