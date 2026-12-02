"use client";

export function LessonToc({
  hasExample,
  hasTryIt,
}: {
  hasExample: boolean;
  hasTryIt: boolean;
}) {
  const items = [
    { id: "lesson-intro", label: "Giriş" },
    { id: "lesson-body", label: "Anlatım" },
    ...(hasExample ? [{ id: "example-heading", label: "Örnek" }] : []),
    ...(hasTryIt ? [{ id: "tryit-heading", label: "Try it" }] : []),
  ];

  return (
    <nav
      aria-label="Sayfa içeriği"
      data-testid="lesson-toc"
      className="sticky top-[8rem] mb-6 rounded-lg border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] p-3 lg:mb-0"
    >
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
        Bu sayfada
      </p>
      <ul className="mt-2 space-y-1 text-sm">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="block rounded px-2 py-1 hover:bg-[var(--md-sys-color-surface-container-high)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
