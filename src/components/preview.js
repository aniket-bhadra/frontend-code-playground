import { parse as parseHtml, parseFragment, serialize as serializeHtml } from "parse5";
import { parse as parseCss } from "postcss";

export const previewMessage = "codepen-preview-diagnostic";

const optionalEndTags = new Set(
  "html head body li dt dd p rb rt rtc rp optgroup option colgroup thead tbody tfoot tr td th plaintext".split(" ")
);
const voidTags = new Set(
  "area base br col embed hr img input link meta param source track wbr".split(" ")
);

const htmlParseErrorMessages = {
  "control-character-in-input-stream": "The HTML contains an invalid control character.",
  "noncharacter-in-input-stream": "The HTML contains an invalid Unicode character.",
  "surrogate-in-input-stream": "The HTML contains an invalid surrogate character.",
  "non-void-html-element-start-tag-with-trailing-solidus": "Only void elements like <br> can end with '/>'.",
  "end-tag-with-attributes": "A closing tag cannot contain attributes.",
  "end-tag-with-trailing-solidus": "A closing tag cannot end with '/'.",
  "unexpected-solidus-in-tag": "Unexpected '/' inside an HTML tag.",
  "unexpected-null-character": "The HTML contains an unexpected null character.",
  "unexpected-question-mark-instead-of-tag-name": "Unexpected '?' where a tag name was expected.",
  "invalid-first-character-of-tag-name": "A tag name cannot start with that character.",
  "unexpected-equals-sign-before-attribute-name": "Unexpected '=' before an attribute name.",
  "missing-end-tag-name": "A closing tag is missing its name.",
  "unexpected-character-in-attribute-name": "Unexpected character in an attribute name.",
  "unknown-named-character-reference": "Unknown HTML character entity.",
  "missing-semicolon-after-character-reference": "Missing ';' after an HTML character entity.",
  "unexpected-character-after-doctype-system-identifier": "Unexpected character after the DOCTYPE identifier.",
  "unexpected-character-in-unquoted-attribute-value": "Unquoted attribute values cannot contain that character.",
  "eof-before-tag-name": "The HTML ends right after '<'.",
  "eof-in-tag": "The HTML ends in the middle of a tag.",
  "missing-attribute-value": "An attribute is missing its value.",
  "missing-whitespace-between-attributes": "Add a space between attributes.",
  "missing-whitespace-after-doctype-public-keyword": "Missing space after DOCTYPE 'PUBLIC'.",
  "missing-whitespace-between-doctype-public-and-system-identifiers": "Missing space between DOCTYPE identifiers.",
  "missing-whitespace-after-doctype-system-keyword": "Missing space after DOCTYPE 'SYSTEM'.",
  "missing-quote-before-doctype-public-identifier": "Missing quote before the DOCTYPE public identifier.",
  "missing-quote-before-doctype-system-identifier": "Missing quote before the DOCTYPE system identifier.",
  "missing-doctype-public-identifier": "The DOCTYPE is missing its public identifier.",
  "missing-doctype-system-identifier": "The DOCTYPE is missing its system identifier.",
  "abrupt-doctype-public-identifier": "The DOCTYPE public identifier ends unexpectedly.",
  "abrupt-doctype-system-identifier": "The DOCTYPE system identifier ends unexpectedly.",
  "cdata-in-html-content": "CDATA sections are not allowed in HTML content.",
  "incorrectly-opened-comment": "The comment starts with an invalid sequence.",
  "eof-in-script-html-comment-like-text": "The script comment is not closed.",
  "eof-in-doctype": "The HTML ends in the middle of the DOCTYPE.",
  "nested-comment": "HTML comments cannot be nested.",
  "abrupt-closing-of-empty-comment": "The comment closes unexpectedly.",
  "eof-in-comment": "The HTML ends before the comment is closed.",
  "incorrectly-closed-comment": "The comment ends with an invalid sequence.",
  "eof-in-cdata": "The HTML ends before the CDATA section is closed.",
  "absence-of-digits-in-numeric-character-reference": "A numeric character reference is missing digits.",
  "null-character-reference": "A character reference points to a null character.",
  "surrogate-character-reference": "A character reference points to an invalid surrogate.",
  "character-reference-outside-unicode-range": "A character reference is outside the valid Unicode range.",
  "control-character-reference": "A character reference points to a control character.",
  "noncharacter-character-reference": "A character reference points to an invalid Unicode character.",
  "missing-whitespace-before-doctype-name": "Missing space before the DOCTYPE name.",
  "missing-doctype-name": "The DOCTYPE is missing its name.",
  "invalid-character-sequence-after-doctype-name": "Invalid text after the DOCTYPE name.",
  "duplicate-attribute": "An attribute appears more than once on the same element.",
  "non-conforming-doctype": "Use the standard <!doctype html> declaration.",
  "missing-doctype": "Add <!doctype html> at the start of the HTML.",
  "misplaced-doctype": "The DOCTYPE must come first in the document.",
  "end-tag-without-matching-open-element": "A closing tag has no matching opening tag.",
  "closing-of-element-with-open-child-elements": "An element was closed before its child elements.",
  "disallowed-content-in-noscript-in-head": "Content inside <noscript> in <head> is not allowed.",
  "open-elements-left-after-eof": "One or more HTML elements were left open at the end of the file.",
  "abandoned-head-element-child": "An element that belongs in <head> appears after <body> started.",
  "misplaced-start-tag-for-head-element": "An element that belongs in <head> is in the wrong place.",
  "nested-noscript-in-head": "<noscript> cannot be nested inside <noscript> in <head>.",
  "eof-in-element-that-can-contain-only-text": "The HTML ends before a text-only element is closed.",
};

const cssSyntaxErrorMessages = {
  "Unclosed block": "Missing closing '}' for a CSS block.",
  "Unclosed bracket": "Missing closing ']' in CSS.",
  "Unclosed string": "Unclosed string in CSS.",
  "Unclosed comment": "Unclosed CSS comment.",
  "Unexpected }": "Unexpected '}' in CSS.",
  "Unknown word": "Unexpected or unknown CSS syntax.",
  "At-rule without name": "An at-rule is missing its name.",
  "Missed semicolon": "Missing ';' before a CSS declaration.",
  "Double colon": "Unexpected '::' in CSS.",
};

function describeHtmlParseError(code) {
  if (htmlParseErrorMessages[code]) return htmlParseErrorMessages[code];
  const readable = code.replace(/-/g, " ");
  return `${readable.charAt(0).toUpperCase()}${readable.slice(1)}.`;
}

function describeCssSyntaxError(reason) {
  if (cssSyntaxErrorMessages[reason]) return cssSyntaxErrorMessages[reason];
  const text = String(reason).trim() || "Invalid CSS syntax";
  const capitalized = `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
  return /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
}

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
        message: `This browser does not support “${prop}: ${value}”.`,
      });
    });
  } catch (error) {
    if (error.name !== "CssSyntaxError") throw error;
    issues.push({ language, line: error.line + lineOffset, message: describeCssSyntaxError(error.reason) });
  }
}

export function describeIssue({ language, line, message }) {
  return `${language}${line ? ` · line ${line}` : ""}: ${message}`;
}

function serialize(value) {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function createScriptNode(source) {
  return parseFragment(`<script>${source}</script>`).childNodes[0];
}

function containsHtmlTag(node, tagName) {
  if (!node) return false;
  if (node.tagName === tagName && node.namespaceURI === "http://www.w3.org/1999/xhtml") return true;
  for (const child of node.childNodes || []) {
    if (containsHtmlTag(child, tagName)) return true;
  }
  return node.content ? containsHtmlTag(node.content, tagName) : false;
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
        message: describeHtmlParseError(error.code),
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

  // Install listeners ahead of user scripts without shifting their line numbers.
  const monitor = `(() => {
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
  })();`.replace(/\n\s*/g, " ");

  const bootstrap = `{
    const [css, js] = ${serialize([css, js])};
    const style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);

    const run = () => {
      const script = document.createElement("script");
      script.textContent = js + "\\n//# sourceURL=playground-js";
      (document.body || document.head).append(script);
    };

    if (document.body) run();
    else document.addEventListener("readystatechange", run, { once: true });
  }`;

  const root = document.childNodes.find((node) => node.tagName === "html");
  const head = root?.childNodes.find((node) => node.tagName === "head");
  const body = root?.childNodes.find((node) => node.tagName === "body");
  const doctype = document.childNodes.find((node) => node.nodeName === "#documentType");
  let srcDoc;

  if (containsHtmlTag(root, "plaintext")) {
    // <plaintext> switches the tokenizer into raw text mode, so serializing
    // would show added closing tags. Keep the original HTML and inject both
    // scripts ahead of the user content instead.
    const insertAt = head?.sourceCodeLocation?.startTag?.endOffset ??
      root?.sourceCodeLocation?.startTag?.endOffset ??
      doctype?.sourceCodeLocation?.endOffset ?? 0;
    const scripts = `<script>${monitor}</script><script>${bootstrap}</script>`;
    srcDoc = `${doctype ? "" : "<!doctype html>"}${html.slice(0, insertAt)}${scripts}${html.slice(insertAt)}`;
  } else {
    // Rebuild the document from the parsed tree so malformed HTML cannot
    // swallow the injected scripts or leak their source into the preview.
    if (head) head.childNodes.unshift(createScriptNode(monitor));

    const bootstrapNode = createScriptNode(bootstrap);
    if (body) {
      body.childNodes.push(bootstrapNode);
    } else if (head) {
      // Frameset documents have no body, so start the bootstrap early and let
      // it wait for the document to load.
      head.childNodes.unshift(bootstrapNode);
    }

    srcDoc = `${doctype ? "" : "<!doctype html>"}${serializeHtml(document)}`;
  }

  return { id, srcDoc, issues, html, css, js };
}
