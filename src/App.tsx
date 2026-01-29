import { useState, useRef, useEffect, useCallback } from "react";
import { FileText, Code2 } from "lucide-react";
import {
  Header,
  FeatureList,
  SectionHeader,
  InputEditor,
  OutputViewer,
  type InputEditorRef,
} from "./components";

function App() {
  const inputEditorRef = useRef<InputEditorRef>(null);
  const [rawHtml, setRawHtml] = useState("");
  const [cleanHtml, setCleanHtml] = useState("");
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

  const cleanWordHtml = useCallback(
    (html: string) => {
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
    },
    [removeLineBreaks, replaceNonAscii],
  );

  const handleConvert = useCallback(() => {
    const html = inputEditorRef.current?.getContent() ?? "";
    const cleaned = cleanWordHtml(html);
    setCleanHtml(cleaned);
  }, [cleanWordHtml]);

  const handleClear = useCallback(() => {
    inputEditorRef.current?.clearContent();
    setRawHtml("");
    setCleanHtml("");
  }, []);

  return (
    <div className="min-h-screen bg-ink-50 text-ink-950 font-body">
      <div
        className="max-w-7xl mx-auto px-4 py-8 sm:px-6 sm:py-10 lg:py-16 flex flex-col"
        style={{ minHeight: "calc(100vh - 6rem)" }}
      >
        <Header />

        <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-stretch flex-1 min-h-0">
          <section
            className="animate-slide-up flex flex-col min-h-[24rem] sm:min-h-0 max-h-[calc(100vh-12rem)] sm:max-h-[calc(100vh-16rem)] lg:max-h-[calc(100vh-18rem)]"
            style={{ animationDelay: "0.1s" }}
          >
            <SectionHeader
              icon={FileText}
              iconBgColor="bg-ink-950"
              title="Input"
              subtitle="Paste or type your content"
            />
            <InputEditor
              ref={inputEditorRef}
              onConvert={handleConvert}
              onClear={handleClear}
              removeLineBreaks={removeLineBreaks}
              onRemoveLineBreaksChange={setRemoveLineBreaks}
              replaceNonAscii={replaceNonAscii}
              onReplaceNonAsciiChange={setReplaceNonAscii}
            />
          </section>

          <section
            className="animate-slide-up flex flex-col min-h-[26rem] sm:min-h-[30rem] md:min-h-[34rem] max-h-[calc(100vh-12rem)] sm:max-h-[calc(100vh-16rem)] lg:max-h-[calc(100vh-18rem)]"
            style={{ animationDelay: "0.2s" }}
          >
            <SectionHeader
              icon={Code2}
              iconBgColor="bg-coral-500"
              title="Output"
              subtitle="Your purified HTML"
            />
            <OutputViewer cleanHtml={cleanHtml} rawHtml={rawHtml} isAnimating={isAnimating} />
          </section>
        </div>

        <FeatureList />
      </div>
    </div>
  );
}

export default App;
