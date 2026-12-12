import { useEffect, useRef, useState } from "react";
import { describeIssue, preparePreview, previewMessage } from "./preview";

const maxRuntimeIssues = 30;

export default function PreviewPane({ html, css, js }) {
  const [preview, setPreview] = useState(null);
  const [runtimeIssues, setRuntimeIssues] = useState([]);
  const [description, setDescription] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const frame = useRef(null);
  const dialog = useRef(null);
  const runId = useRef(0);

  useEffect(() => {
    function receiveIssue(event) {
      const data = event.data;
      if (event.source !== frame.current?.contentWindow || event.origin !== "null" ||
          data?.type !== previewMessage || data.id !== runId.current ||
          !["JavaScript", "CSS"].includes(data.language) || typeof data.message !== "string") return;

      const issue = {
        language: data.language,
        message: data.message.slice(0, 1000),
        line: Number.isInteger(data.line) && data.line > 0 ? data.line : undefined,
      };
      setRuntimeIssues((previous) => [
        ...previous.filter((item) => describeIssue(item) !== describeIssue(issue)),
        issue,
      ].slice(-maxRuntimeIssues));
    }
    window.addEventListener("message", receiveIssue);
    return () => window.removeEventListener("message", receiveIssue);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      runId.current += 1;
      setRuntimeIssues([]);
      setPreview(preparePreview(html, css, js, runId.current));
    }, 250);
    return () => clearTimeout(timeout);
  }, [html, css, js]);

  const current = preview && preview.html === html && preview.css === css && preview.js === js;
  const issues = current ? [...preview.issues, ...runtimeIssues] : [];
  const latest = issues[issues.length - 1];

  async function copyPrompt(event) {
    event.preventDefault();
    const details = description.trim() || "Review the code and fix any issues you find.";
    const diagnostics = issues.length ? issues.map(describeIssue).join("\n") : "No diagnostics reported.";
    const prompt = [
      "Help me debug this web page. Explain the cause and suggest the smallest changes that fix it.",
      `## What to fix or change\n${details}`,
      `## Preview diagnostics\n${diagnostics}`,
      `## HTML\n${html}`,
      `## CSS\n${css}`,
      `## JavaScript\n${js}`,
    ].join("\n\n");

    try {
      await navigator.clipboard.writeText(prompt);
      dialog.current.close();
      setCopyStatus("Prompt copied.");
    } catch {
      setCopyStatus("Could not copy. Check your browser’s clipboard permissions and try again.");
    }
  }

  return (
    <div className="pane output" id="preview-pane">
      <iframe key={preview?.id} ref={frame} srcDoc={preview?.srcDoc} title="output" sandbox="allow-scripts" />
      <div className="preview-tools">
        {latest ? (
          <details className="preview-diagnostics">
            <summary aria-live="polite" title={describeIssue(latest)}>
              {issues.length} {issues.length === 1 ? "issue" : "issues"} · {describeIssue(latest)}
            </summary>
            <ul>
              {issues.map((issue, index) => <li key={index}>{describeIssue(issue)}</li>)}
            </ul>
          </details>
        ) : (
          <span className="preview-status" role="status">{current ? "No issues reported" : "Checking preview…"}</span>
        )}
        <button type="button" onClick={() => {
          setCopyStatus("");
          dialog.current.showModal();
        }}>Fix This</button>
        {copyStatus === "Prompt copied." && <span className="preview-copy-status" role="status">{copyStatus}</span>}
      </div>

      <dialog className="fix-prompt" ref={dialog} aria-labelledby="fix-prompt-title"
        aria-describedby="fix-prompt-included">
        <form onSubmit={copyPrompt}>
          <h2 id="fix-prompt-title">Fix This</h2>
          <div className="fix-prompt-included" id="fix-prompt-included">
            <strong>Included automatically in the prompt</strong>
            <span>Your full HTML, CSS, and JavaScript, plus all current preview issues.</span>
            <span className="fix-prompt-usage">Copy the prompt, then paste it into your preferred coding agent or LLM.</span>
          </div>
          <label htmlFor="fix-description">Additional details (optional)</label>
          <textarea id="fix-description" rows={3} value={description}
            placeholder="Describe anything else you want fixed or changed."
            onChange={(event) => setDescription(event.target.value)} />
          <p className="fix-prompt-hint">
            Anything you add here is included when you copy the prompt. Leave it blank to use the default debugging request.
          </p>
          {copyStatus && copyStatus !== "Prompt copied." && <p role="status">{copyStatus}</p>}
          <div className="fix-prompt-actions">
            <button type="button" onClick={() => dialog.current.close()}>Cancel</button>
            <button type="submit" disabled={!current}>Copy prompt</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
