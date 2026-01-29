interface CleanOptions {
  removeLineBreaks: boolean;
  replaceNonAscii: boolean;
}

export function cleanWordHtml(html: string, options: CleanOptions): string {
  const { removeLineBreaks, replaceNonAscii } = options;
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
}
