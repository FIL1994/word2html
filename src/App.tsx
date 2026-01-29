import { useState, useRef, useEffect } from "react";
import {
  Copy,
  Check,
  Bold,
  Italic,
  List,
  Sparkles,
  ArrowRight,
  FileText,
  Code2,
  Eye,
  Trash2,
} from "lucide-react";

function App() {
  const editorRef = useRef<HTMLDivElement>(null);
  const [rawHtml, setRawHtml] = useState("");
  const [cleanHtml, setCleanHtml] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"html" | "preview" | "raw">("html");
  const [isAnimating, setIsAnimating] = useState(false);

  const getInitialValue = (param: string, defaultValue: boolean) => {
    const params = new URLSearchParams(window.location.search);
    const value = params.get(param);
    return value !== null ? value === "true" : defaultValue;
  };

  const [removeLineBreaks, setRemoveLineBreaks] = useState(() =>
    getInitialValue("removeLineBreaks", true),
  );
  const [replaceNonAscii, setReplaceNonAscii] = useState(() =>
    getInitialValue("replaceNonAscii", true),
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (removeLineBreaks === false) {
      params.set("removeLineBreaks", "false");
    } else {
      params.delete("removeLineBreaks");
    }
    if (replaceNonAscii === false) {
      params.set("replaceNonAscii", "false");
    } else {
      params.delete("replaceNonAscii");
    }
    const queryString = params.toString();
    const newUrl = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;
    window.history.replaceState({}, "", newUrl);
  }, [removeLineBreaks, replaceNonAscii]);

  const cleanWordHtml = (html: string) => {
    setIsAnimating(true);
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    setRawHtml(html);

    const processNode = (node: Node): string => {
      if (node.nodeType === Node.TEXT_NODE) {
        return node.textContent || "";
      }
      if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as HTMLElement;
        let tagName = element.tagName.toLowerCase();
        const children = Array.from(element.childNodes)
          .map((child) => processNode(child))
          .join("");

        if (tagName === "b") tagName = "strong";
        if (tagName === "i") tagName = "em";

        const semanticTags = [
          "p",
          "h1",
          "h2",
          "h3",
          "h4",
          "h5",
          "h6",
          "ul",
          "ol",
          "li",
          "strong",
          "em",
          "u",
          "a",
          "blockquote",
          "pre",
          "code",
          "br",
          "hr",
          "table",
          "thead",
          "tbody",
          "tr",
          "td",
          "th",
          "div",
          "span",
        ];

        if (semanticTags.includes(tagName)) {
          if (tagName === "a" && element.hasAttribute("href")) {
            return `<${tagName} href="${element.getAttribute("href")}">${children}</${tagName}>`;
          }
          if (tagName === "br" || tagName === "hr") {
            if (tagName === "br" && removeLineBreaks) {
              return " ";
            }
            return `<${tagName}>`;
          }
          if (tagName === "div" || tagName === "span") {
            return children;
          }
          return `<${tagName}>${children}</${tagName}>`;
        }
        return children;
      }
      return "";
    };

    let cleaned = processNode(doc.body);
    cleaned = cleaned
      .replace(/\n\s*\n/g, "\n")
      .replace(/>\s+</g, ">\n<")
      .trim();

    if (replaceNonAscii) {
      cleaned = cleaned.replace(/[\u007F-\uFFFF]/gu, (char) => {
        return `&#${char.charCodeAt(0)};`;
      });
    }

    setTimeout(() => setIsAnimating(false), 300);
    return cleaned;
  };

  const applyFormat = (command: string) => {
    document.execCommand(command, false);
    editorRef.current?.focus();
  };

  const handleConvert = async () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      const cleaned = cleanWordHtml(html);
      setCleanHtml(cleaned);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(cleanHtml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePaste = () => {
    requestAnimationFrame(() => {
      handleConvert();
    });
  };

  const handleClear = () => {
    if (editorRef.current) {
      editorRef.current.innerHTML = "";
      setRawHtml("");
      setCleanHtml("");
    }
  };

  const tabs = [
    { id: "html" as const, label: "Clean HTML", icon: Code2 },
    { id: "preview" as const, label: "Preview", icon: Eye },
    { id: "raw" as const, label: "Raw Input", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-ink-50 text-ink-950 font-body">
      <div
        className="max-w-[90rem] mx-auto px-6 pt-6 lg:pt-12 flex flex-col"
        style={{ minHeight: "calc(100vh - 6rem)" }}
      >
        <header className="mb-8 lg:mb-12 animate-fade-in">
          <div className="flex items-baseline gap-4 mb-3">
            <h1 className="font-display text-5xl lg:text-7xl font-semibold tracking-tight text-ink-950">
              Word
              <span className="text-coral-500">→</span>
              HTML
            </h1>
          </div>
          <p className="text-lg lg:text-xl text-ink-600 max-w-2xl font-body leading-relaxed">
            Type or paste your content and get clean, semantic HTML
          </p>
        </header>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-stretch flex-1 min-h-0">
          <section className="animate-slide-up flex flex-col" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-ink-950 flex items-center justify-center">
                <FileText className="w-5 h-5 text-ink-50" />
              </div>
              <div>
                <h2 className="font-display text-xl font-semibold text-ink-950">Input</h2>
                <p className="text-sm text-ink-500">Paste or type your content</p>
              </div>
            </div>

            <div className="flex flex-col flex-1 bg-white rounded-2xl shadow-sm border border-ink-200 overflow-hidden min-h-0">
              <div className="flex items-center justify-between p-3 border-b border-ink-100 bg-ink-50/50 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => applyFormat("bold")}
                    className="p-2.5 rounded-lg hover:bg-ink-200/50 transition-colors text-ink-600 hover:text-ink-900"
                    title="Bold (Ctrl+B)"
                  >
                    <Bold className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => applyFormat("italic")}
                    className="p-2.5 rounded-lg hover:bg-ink-200/50 transition-colors text-ink-600 hover:text-ink-900"
                    title="Italic (Ctrl+I)"
                  >
                    <Italic className="w-4 h-4" />
                  </button>
                  <div className="w-px h-6 bg-ink-200 mx-2" />
                  <button
                    onClick={() => applyFormat("insertUnorderedList")}
                    className="p-2.5 rounded-lg hover:bg-ink-200/50 transition-colors text-ink-600 hover:text-ink-900"
                    title="Bullet List"
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={handleClear}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-ink-500 hover:text-coral-500 hover:bg-coral-50 rounded-lg transition-colors"
                  title="Clear editor"
                  aria-label="Clear editor"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear</span>
                </button>
              </div>

              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                onPaste={handlePaste}
                onInput={handleConvert}
                className="flex-1 min-h-0 overflow-auto p-6 outline-none text-ink-800 leading-relaxed scrollbar-thin scrollbar-thumb-ink-300 scrollbar-track-transparent hover:scrollbar-thumb-ink-400 empty:before:content-[attr(data-placeholder)] empty:before:text-ink-400"
                data-placeholder="Paste Word content here..."
                role="textbox"
                aria-label="Content editor"
              />

              <div className="p-4 bg-ink-50/70 border-t border-ink-100 shrink-0">
                <div className="space-y-3 mb-4">
                  <label className="flex items-center gap-3 text-sm text-ink-700 cursor-pointer group">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={removeLineBreaks}
                        onChange={(e) => setRemoveLineBreaks(e.target.checked)}
                        className="peer sr-only"
                      />
                      <div className="w-10 h-6 bg-ink-300 rounded-full peer-checked:bg-coral-500 transition-colors" />
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
                    </div>
                    <span className="group-hover:text-ink-900 transition-colors">
                      Remove line breaks
                    </span>
                  </label>
                  <label className="flex items-center gap-3 text-sm text-ink-700 cursor-pointer group">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={replaceNonAscii}
                        onChange={(e) => setReplaceNonAscii(e.target.checked)}
                        className="peer sr-only"
                      />
                      <div className="w-10 h-6 bg-ink-300 rounded-full peer-checked:bg-coral-500 transition-colors" />
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4" />
                    </div>
                    <span className="group-hover:text-ink-900 transition-colors">
                      Escape non-ASCII characters
                    </span>
                  </label>
                </div>

                <button
                  onClick={handleConvert}
                  className="w-full flex items-center justify-center gap-2 bg-ink-950 hover:bg-coral-500 text-white px-6 py-3.5 rounded-xl font-medium transition-all duration-300 group"
                >
                  <Sparkles className="w-4 h-4 group-hover:animate-pulse-subtle" />
                  <span>Clean & Convert</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </section>

          <section className="animate-slide-up flex flex-col" style={{ animationDelay: "0.2s" }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-coral-500 flex items-center justify-center">
                  <Code2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-semibold text-ink-950">Output</h2>
                  <p className="text-sm text-ink-500">Your purified HTML</p>
                </div>
              </div>
              {cleanHtml && (
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-4 py-2 bg-ink-100 hover:bg-coral-500 hover:text-white text-ink-700 rounded-lg font-medium transition-all duration-200 text-sm"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>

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
                {isAnimating && (
                  <div className="absolute inset-0 bg-coral-500/5 animate-pulse z-10" />
                )}

                {activeTab === "html" ? (
                  <textarea
                    value={cleanHtml}
                    readOnly
                    placeholder="Clean HTML will appear here..."
                    className="w-full h-full overflow-auto p-6 bg-ink-900 resize-none font-mono text-sm text-ink-200 outline-none placeholder:text-ink-500 scrollbar-thin scrollbar-thumb-ink-600 scrollbar-track-transparent hover:scrollbar-thumb-ink-500"
                    spellCheck={false}
                    aria-label="HTML Output"
                  />
                ) : activeTab === "preview" ? (
                  <div
                    dangerouslySetInnerHTML={{
                      __html:
                        cleanHtml ||
                        '<p class="text-ink-400 italic">Preview will appear here...</p>',
                    }}
                    className="h-full overflow-auto p-6 bg-white text-ink-800 prose prose-ink max-w-none scrollbar-thin scrollbar-thumb-ink-300 scrollbar-track-transparent hover:scrollbar-thumb-ink-400"
                    aria-label="HTML Preview"
                  />
                ) : (
                  <textarea
                    value={rawHtml}
                    readOnly
                    placeholder="Raw HTML will appear here..."
                    className="w-full h-full overflow-auto p-6 bg-ink-800 resize-none font-mono text-sm text-ink-300 outline-none placeholder:text-ink-500 scrollbar-thin scrollbar-thumb-ink-600 scrollbar-track-transparent hover:scrollbar-thumb-ink-500"
                    spellCheck={false}
                    aria-label="Raw HTML Output"
                  />
                )}
              </div>
            </div>
          </section>
        </div>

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
                <div className="flex items-center gap-2 text-ink-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral-500" />
                  Headings h1–h6
                </div>
                <div className="flex items-center gap-2 text-ink-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral-500" />
                  Paragraphs
                </div>
                <div className="flex items-center gap-2 text-ink-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral-500" />
                  Lists & Links
                </div>
                <div className="flex items-center gap-2 text-ink-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral-500" />
                  Tables
                </div>
                <div className="flex items-center gap-2 text-ink-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral-500" />
                  Formatting tags
                </div>
                <div className="flex items-center gap-2 text-ink-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral-500" />
                  Quotes
                </div>
                <div className="flex items-center gap-2 text-ink-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral-500" />
                  Code blocks
                </div>
                <div className="flex items-center gap-2 text-ink-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral-500" />
                  Horizontal rules
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
