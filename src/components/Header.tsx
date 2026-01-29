export function Header() {
  return (
    <header className="mb-16 lg:mb-20 animate-fade-in">
      <div className="flex items-baseline gap-4 mb-3">
        <h1 className="font-display text-5xl lg:text-7xl font-semibold tracking-tight text-ink-950">
          Word
          <span className="text-coral-500">→</span>
          HTML
        </h1>
      </div>
      <p className="text-lg lg:text-xl text-ink-600 max-w-2xl font-body leading-relaxed">
        Transform messy Word documents into pristine, semantic HTML.
        <br className="hidden sm:block" />
        No cruft. No inline styles. Just clean markup.
      </p>
    </header>
  );
}
