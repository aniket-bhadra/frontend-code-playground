import React, { useEffect, useRef, useState } from "react";
//base css
import "codemirror/lib/codemirror.css";

//theme css
import "codemirror/theme/material.css";

import "codemirror/mode/htmlmixed/htmlmixed";
import "codemirror/mode/javascript/javascript";
import "codemirror/mode/css/css";
import { Controlled as ControlledEditor } from "react-codemirror2";
import { backgroundColorFinder } from "./editorStylingLogics/editorStylingLogics";

const COPY_CONFIRMATION_MS = 2000;

const Editor = ({
  displayName,
  language,
  value,
  onChange,
  open,
  setOpen,
  displayIcon,
}) => {
  const editorRef = useRef(null);
  const copyResetTimer = useRef(null);
  const [clipboardError, setClipboardError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => () => clearTimeout(copyResetTimer.current), []);

  const handleChange = (editor, data, value) => {
    onChange(value);
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setClipboardError("");
      setCopied(true);
      clearTimeout(copyResetTimer.current);
      copyResetTimer.current = setTimeout(() => {
        setCopied(false);
        copyResetTimer.current = null;
      }, COPY_CONFIRMATION_MS);
    } catch {
      clearTimeout(copyResetTimer.current);
      setCopied(false);
      setClipboardError("Copy failed. Use your keyboard’s copy shortcut.");
    }
  };

  const pasteCode = async () => {
    try {
      const text = await navigator.clipboard.readText();
      const editor = editorRef.current;
      if (text) editor.replaceSelection(text, "end", "paste");
      editor.focus();
      setClipboardError("");
    } catch {
      setClipboardError("Paste failed. Use your keyboard’s paste shortcut.");
    }
  };

  return (
    <div className={`editor-container ${open ? "" : "collapsed"}`}>
      <div className="editor-title">
        <span className="display-title">
          <span
            className="display-icon"
            aria-hidden="true"
            style={{ backgroundColor: backgroundColorFinder(displayIcon) }}
          >
            {displayIcon}
          </span>
          <span className="display-name">{displayName}</span>
        </span>
        <div className="editor-actions">
          <button
            type="button"
            onClick={copyCode}
            className={`copy-button${copied ? " is-copied" : ""}`}
            aria-label={copied ? `${displayName} copied to clipboard` : `Copy ${displayName}`}
            aria-live="polite"
          >
            <span className="copy-label copy-label-default">Copy</span>
            <span className="copy-label copy-label-success" aria-hidden="true">
              Copied ✓
            </span>
          </button>
          <button
            type="button"
            className="paste-button"
            onClick={pasteCode}
            aria-label={`Paste ${displayName}`}
          >
            Paste
          </button>
          <button
            type="button"
            aria-label={`Collapse ${displayName}`}
            className="expand-collapse-btn"
            onClick={() => setOpen((prevOpen) => !prevOpen)}
          >
            {open && <i className="fa-solid fa-pen-fancy fa-xl"></i>}
          </button>
        </div>
      </div>
      {clipboardError && (
        <div className="clipboard-error" role="status">{clipboardError}</div>
      )}
      <ControlledEditor
        editorDidMount={(editor) => {
          editorRef.current = editor;
        }}
        onBeforeChange={handleChange}
        value={value}
        className="code-mirror-wrapper"
        options={{
          lineWrapping: true,
          mode: language,
          lineNumbers: true,
          theme: "material",
        }}
      />
    </div>
  );
};

export default Editor;
