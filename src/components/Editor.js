import React, { useRef, useState } from "react";
//base css
import "codemirror/lib/codemirror.css";

//theme css
import "codemirror/theme/material.css";

import "codemirror/mode/htmlmixed/htmlmixed";
import "codemirror/mode/javascript/javascript";
import "codemirror/mode/css/css";
import { Controlled as ControlledEditor } from "react-codemirror2";
import {
  marginBottmFinder,
  backgroundColorFinder,
  fontFinder,
  paddingTopFinder,
} from "./editorStylingLogics/editorStylingLogics";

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
  const [clipboardError, setClipboardError] = useState("");

  const handleChange = (editor, data, value) => {
    onChange(value);
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setClipboardError("");
    } catch {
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
            style={{
              position: "relative",
              bottom: `${marginBottmFinder(displayIcon)}`,
              right: "6px",
              backgroundColor: `${backgroundColorFinder(displayIcon)}`,
              padding: "3.9px",
              fontSize: `${fontFinder(displayIcon)}`,
              borderRadius: "35%",
              paddingTop: `${paddingTopFinder(displayIcon)}`,
              color: "#060606",
              fontWeight: "bolder",
            }}
          >
            {displayIcon}
          </span>
          {displayName}
        </span>
        <div className="editor-actions">
          <button type="button" onClick={copyCode} aria-label={`Copy ${displayName}`}>
            Copy
          </button>
          <button type="button" onClick={pasteCode} aria-label={`Paste ${displayName}`}>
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
