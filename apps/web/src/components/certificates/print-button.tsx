"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      className="rounded-md border border-[var(--md-sys-color-outline)] px-4 py-2 text-sm hover:bg-[var(--md-sys-color-surface-container-high)]"
      onClick={() => window.print()}
    >
      Yazdır
    </button>
  );
}