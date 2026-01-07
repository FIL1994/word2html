import { useState, useRef, useEffect } from "react";
import { Copy, Check, Bold, Italic, List } from "lucide-react";
// import { prettyPrintHtml } from "./prettyPrintHtml";

function App() {
  const editorRef = useRef<HTMLDivElement>(null);
  const [cleanHtml, setCleanHtml] = useState("");
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"html" | "preview">("html");
  const [currentBlockFormat, setCurrentBlockFormat] = useState("p");
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);

  // Initialize from URL params, default to true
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

  // Sync checkbox state to URL (only save if false to keep URL clean)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    // Only add to URL if false (deviation from default)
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
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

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
      cleaned = cleaned.replace(/[^\x00-\x7F]/g, (char) => {
        return `&#${char.charCodeAt(0)};`;
      });
    }

    return cleaned;
  };

  const applyFormat = (command: string) => {
    document.execCommand(command, false);
    editorRef.current?.focus();
  };

  const applyBlockFormat = (tag: string) => {
    document.execCommand("formatBlock", false, `<${tag}>`);
    setCurrentBlockFormat(tag);
    editorRef.current?.focus();
  };

  const updateFormatState = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    let node = selection.anchorNode;
    if (!node) return;

    // Track formatting states
    let foundBold = false;
    let foundItalic = false;
    let foundBlockFormat = false;

    // Traverse up to find block element and inline formatting
    let currentNode: Node | null = node;
    while (currentNode && currentNode !== editorRef.current) {
      if (currentNode.nodeType === Node.ELEMENT_NODE) {
        const element = currentNode as HTMLElement;
        const tagName = element.tagName.toLowerCase();

        // Check for block format
        if (!foundBlockFormat && ["p", "h1", "h2", "h3", "h4", "h5", "h6"].includes(tagName)) {
          setCurrentBlockFormat(tagName);
          foundBlockFormat = true;
        }

        // Check for bold (tags)
        if (tagName === "strong" || tagName === "b") {
          foundBold = true;
        }

        // Check for bold (inline styles)
        if (!foundBold && element.style.fontWeight) {
          const fontWeight = element.style.fontWeight;
          if (fontWeight === "bold" || fontWeight === "bolder" || parseInt(fontWeight) >= 700) {
            foundBold = true;
          }
        }

        // Check for italic (tags)
        if (tagName === "em" || tagName === "i") {
          foundItalic = true;
        }

        // Check for italic (inline styles)
        if (!foundItalic && element.style.fontStyle === "italic") {
          foundItalic = true;
        }
      }
      currentNode = currentNode.parentNode;
    }

    // Update states
    if (!foundBlockFormat) {
      setCurrentBlockFormat("p");
    }
    setIsBold(foundBold);
    setIsItalic(foundItalic);
  };

  const handleConvert = async () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      const cleaned = cleanWordHtml(html);
      // const formatted = await prettyPrintHtml(cleaned);
      setCleanHtml(cleaned);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(cleanHtml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePaste = (_ev: React.ClipboardEvent) => {
    // Trigger conversion after paste completes
    requestAnimationFrame(() => {
      handleConvert();
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Word to Clean HTML</h1>
          <p className="text-slate-600">Type or paste your content and get clean, semantic HTML</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6 flex flex-col h-[calc(100vh-16rem)]">
            <div className="flex gap-2 mb-4">
              <select
                onChange={(e) => applyBlockFormat(e.target.value)}
                value={currentBlockFormat}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 hover:border-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent focus-visible:outline-none bg-white"
              >
                <option value="p">Paragraph</option>
                <option value="h1">Heading 1</option>
                <option value="h2">Heading 2</option>
                <option value="h3">Heading 3</option>
                <option value="h4">Heading 4</option>
                <option value="h5">Heading 5</option>
                <option value="h6">Heading 6</option>
              </select>
              <div className="border-l border-slate-300 mx-1"></div>
              <button
                onClick={() => applyFormat("bold")}
                className={`p-2 rounded-lg transition-colors ${
                  isBold
                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                    : "hover:bg-slate-100 text-slate-600 hover:text-slate-900"
                }`}
                title="Bold (Ctrl+B)"
              >
                <Bold size={20} />
              </button>
              <button
                onClick={() => applyFormat("italic")}
                className={`p-2 rounded-lg transition-colors ${
                  isItalic
                    ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                    : "hover:bg-slate-100 text-slate-600 hover:text-slate-900"
                }`}
                title="Italic (Ctrl+I)"
              >
                <Italic size={20} />
              </button>
              <button
                onClick={() => applyFormat("insertUnorderedList")}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600 hover:text-slate-900"
                title="Bullet List"
              >
                <List size={20} />
              </button>
            </div>
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onPaste={handlePaste}
              onKeyUp={updateFormatState}
              onClick={updateFormatState}
              className="flex-1 p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent focus-visible:outline-none overflow-auto text-base leading-relaxed mb-4"
            />
            <div className="sticky bottom-0 bg-white pt-4 border-t border-slate-200 -mx-6 px-6 -mb-6 pb-6">
              <div className="space-y-2 mb-4">
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={removeLineBreaks}
                    onChange={(e) => setRemoveLineBreaks(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  Remove line breaks (br tags)
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={replaceNonAscii}
                    onChange={(e) => setReplaceNonAscii(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                  />
                  Replace non-ASCII with HTML entities
                </label>
              </div>
              <button
                onClick={handleConvert}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Convert
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 flex flex-col h-[calc(100vh-16rem)]">
            <div className="flex gap-2 mb-4 border-b border-slate-200">
              <button
                onClick={() => setActiveTab("html")}
                className={`px-4 py-2 font-medium transition-colors ${
                  activeTab === "html"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                HTML
              </button>
              <button
                onClick={() => setActiveTab("preview")}
                className={`px-4 py-2 font-medium transition-colors ${
                  activeTab === "preview"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Preview
              </button>
            </div>
            {activeTab === "html" ? (
              <textarea
                value={cleanHtml}
                readOnly
                placeholder="Clean HTML will appear here..."
                className="flex-1 p-4 border border-slate-300 rounded-lg bg-slate-50 resize-none font-mono text-sm mb-4 overflow-auto"
              />
            ) : (
              <div
                dangerouslySetInnerHTML={{ __html: cleanHtml }}
                className="flex-1 p-4 border border-slate-300 rounded-lg bg-white overflow-auto text-base leading-relaxed mb-4"
              />
            )}
            <div className="sticky bottom-0 bg-white pt-4 border-t border-slate-200 -mx-6 px-6 -mb-6 pb-6">
              {cleanHtml && (
                <button
                  onClick={handleCopy}
                  className="flex items-center justify-center gap-2 w-full bg-slate-600 hover:bg-slate-700 text-white px-4 py-3 rounded-lg font-medium transition-colors"
                >
                  {copied ? (
                    <>
                      <Check size={18} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy size={18} />
                      Copy HTML
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-slate-700 mb-3">What gets preserved:</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-slate-600">
            <ul className="space-y-1">
              <li>• Headings (h1-h6)</li>
              <li>• Paragraphs (p)</li>
              <li>• Lists (ul, ol, li)</li>
              <li>• Text formatting (strong, em, b, i, u)</li>
            </ul>
            <ul className="space-y-1">
              <li>• Links (a with href)</li>
              <li>• Tables (table, tr, td, th)</li>
              <li>• Quotes (blockquote)</li>
              <li>• Code blocks (pre, code)</li>
            </ul>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            All CSS styles, classes, IDs, and non-semantic wrapper tags are removed.
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
