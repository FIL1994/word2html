const features = [
  "Headings h1–h6",
  "Paragraphs",
  "Lists & Links",
  "Tables",
  "Formatting tags",
  "Quotes",
  "Code blocks",
  "Horizontal rules",
];

export function FeatureList() {
  return (
    <footer className="mt-16 lg:mt-20 animate-slide-up" style={{ animationDelay: "0.3s" }}>
      <div className="border-t border-ink-200 pt-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <h3 className="font-display text-lg font-semibold text-ink-900 mb-2">
              What gets preserved
            </h3>
            <p className="text-ink-500 text-sm">
              All CSS styles, classes, IDs, and non-semantic wrapper tags are stripped away.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-3 text-sm">
            {features.map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-ink-700">
                <span className="w-1.5 h-1.5 rounded-full bg-coral-500" />
                {feature}
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
