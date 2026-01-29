import { useState } from "react";
import { Copy, Check, Code2, Eye, FileText } from "lucide-react";

interface OutputViewerProps {
  cleanHtml: string;
  rawHtml: string;
  isAnimating: boolean;
}

type TabId = "html" | "preview" | "raw";

interface Tab {
  id: TabId;
  label: string;
  icon: typeof Code2;
}

const tabs: Tab[] = [
  { id: "html", label: "Clean HTML", icon: Code2 },
  { id: "preview", label: "Preview", icon: Eye },
  { id: "raw", label: "Raw Input", icon: FileText },
];

export function OutputViewer({ cleanHtml, rawHtml, isAnimating }: OutputViewerProps) {
  const [activeTab, setActiveTab] = useState<TabId>("html");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(cleanHtml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col flex-1 bg-white rounded-2xl shadow-xl overflow-hidden border border-ink-200 min-h-0">
      <div className="flex items-center gap-1 p-2 bg-ink-50/70 border-b border-ink-100 shrink-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === tab.id
                ? "bg-coral-500 text-white"
                : "text-ink-500 hover:text-ink-900 hover:bg-ink-100"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="relative flex-1 min-h-0">
        {isAnimating && <div className="absolute inset-0 bg-coral-500/5 animate-pulse z-10" />}

        {activeTab === "html" && (
          <textarea
            value={cleanHtml}
            readOnly
            placeholder="Clean HTML will appear here..."
            className="w-full h-full overflow-auto p-4 sm:p-6 bg-ink-900 resize-none font-mono text-sm text-ink-200 outline-none placeholder:text-ink-500 scrollbar-thin scrollbar-thumb-ink-600 scrollbar-track-transparent hover:scrollbar-thumb-ink-500"
            spellCheck={false}
            aria-label="HTML Output"
          />
        )}

        {activeTab === "preview" && (
          <div
            dangerouslySetInnerHTML={{
              __html: cleanHtml || '<p class="text-ink-400 italic">Preview will appear here...</p>',
            }}
            className="h-full overflow-auto p-4 sm:p-6 bg-white text-ink-800 prose prose-ink max-w-none scrollbar-thin scrollbar-thumb-ink-300 scrollbar-track-transparent hover:scrollbar-thumb-ink-400"
            aria-label="HTML Preview"
          />
        )}

        {activeTab === "raw" && (
          <textarea
            value={rawHtml}
            readOnly
            placeholder="Raw HTML will appear here..."
            className="w-full h-full overflow-auto p-4 sm:p-6 bg-ink-800 resize-none font-mono text-sm text-ink-300 outline-none placeholder:text-ink-500 scrollbar-thin scrollbar-thumb-ink-600 scrollbar-track-transparent hover:scrollbar-thumb-ink-500"
            spellCheck={false}
            aria-label="Raw HTML Output"
          />
        )}
      </div>

      {cleanHtml && (
        <div className="p-4 bg-ink-50/70 border-t border-ink-100 shrink-0">
          <button
            onClick={handleCopy}
            className="w-full flex items-center justify-center gap-2 bg-ink-100 hover:bg-coral-500 hover:text-white text-ink-700 px-4 py-3 rounded-xl font-medium transition-all duration-200"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy HTML</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
