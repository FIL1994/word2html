import { format } from "prettier";
import * as htmlPlugin from "prettier/plugins/html";

export function prettyPrintHtml(html: string): Promise<string> {
  return format(html, {
    parser: "html",
    plugins: [htmlPlugin],
  });
}
