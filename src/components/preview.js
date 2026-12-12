import { parse as parseHtml } from "parse5";
import { parse as parseCss } from "postcss";

export const previewMessage = "codepen-preview-diagnostic";

const optionalEndTags = new Set(
  "html head body li dt dd p rb rt rtc rp optgroup option colgroup thead tbody tfoot tr td th".split(" ")
);
const voidTags = new Set(
  "area base br col embed hr img input link meta param source track wbr".split(" ")
);

function checkCss(source, issues, lineOffset = 0, language = "CSS") {
  try {
    const sheet = parseCss(source, { from: "editor.css" });
    sheet.walkDecls((declaration) => {
      const { prop, value, parent } = declaration;
      // At-rule descriptors and custom or vendor properties have separate rules.
      if (parent.type !== "rule" || prop.startsWith("-") || CSS.supports(prop, value)) return;
      issues.push({
        language,
        line: declaration.source.start.line + lineOffset,
        message: `This browser does not accept “${prop}: ${value}”.`,
      });
    });
  } catch (error) {
    if (error.name !== "CssSyntaxError") throw error;
    issues.push({ language, line: error.line + lineOffset, message: error.reason });
  }
}

export function describeIssue({ language, line, message }) {
  return `${language}${line ? ` · line ${line}` : ""}: ${message}`;
}

function serialize(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function preparePreview(html, css, js, id) {
  const issues = [];
  const document = parseHtml(html, {
    sourceCodeLocationInfo: true,
    onParseError(error) {
      if (error.code === "missing-doctype") return;
      issues.push({
        language: "HTML",
        line: error.startLine,
        message: error.code.replace(/-/g, " "),
      });
    },
  });

  const nodes = [...document.childNodes];
  for (const node of nodes) {
    for (const child of node.childNodes || node.content?.childNodes || []) nodes.push(child);
    const location = node.sourceCodeLocation;
    if (!location?.startTag) continue;
    const tag = node.tagName;
    if (node.namespaceURI === "http://www.w3.org/1999/xhtml" &&
        !optionalEndTags.has(tag) && !voidTags.has(tag) && !location.endTag) {
      issues.push({ language: "HTML", line: location.startLine, message: `Missing closing </${tag}> tag.` });
    }
    if (tag === "style") {
      const start = location.startTag;
      const end = location.endTag?.startOffset ?? html.length;
      checkCss(html.slice(start.endOffset, end), issues, start.endLine - 1, "HTML <style>");
    }
  }
  checkCss(css, issues);

  const doctype = document.childNodes.find((node) => node.nodeName === "#documentType");
  const root = document.childNodes.find((node) => node.tagName === "html");
  const head = root.childNodes.find((node) => node.tagName === "head");
  const insertAt = head?.sourceCodeLocation?.startTag?.endOffset ??
    root.sourceCodeLocation?.startTag?.endOffset ?? doctype?.sourceCodeLocation?.endOffset ?? 0;

  // Install listeners ahead of user scripts without shifting their line numbers.
  const monitor = `<script>(() => {
    const report = (language, message, line) => parent.postMessage({
      type: ${serialize(previewMessage)}, id: ${id}, language, message, line
    }, ${serialize(window.location.origin)});
    window.addEventListener("error", (event) => {
      if (event instanceof ErrorEvent) {
        report("JavaScript", event.message, event.lineno);
      } else if (event.target instanceof HTMLScriptElement) {
        report("JavaScript", "Could not load script: " + event.target.getAttribute("src"));
      } else if (event.target instanceof HTMLLinkElement && event.target.relList.contains("stylesheet")) {
        report("CSS", "Could not load stylesheet: " + event.target.getAttribute("href"));
      }
    }, true);
    window.addEventListener("unhandledrejection", ({ reason }) => {
      const line = /playground-js:(\\d+):/.exec(reason?.stack)?.[1];
      report("JavaScript", "Unhandled promise rejection: " + String(reason), Number(line) || undefined);
    });
  })();</script>`.replace(/\n\s*/g, " ");

  const srcDoc = `${doctype ? "" : "<!doctype html>"}${html.slice(0, insertAt)}${monitor}${html.slice(insertAt)}
    <script>
      {
        const [css, js] = ${serialize([css, js])};
        const style = document.createElement("style");
        style.textContent = css;
        document.head.append(style);

        const run = () => {
          const script = document.createElement("script");
          script.textContent = js + "\\n//# sourceURL=playground-js";
          document.body.append(script);
        };

        if (document.body) run();
        else document.addEventListener("readystatechange", run, { once: true });
      }
    </script>`;

  return { id, srcDoc, issues, html, css, js };
}
