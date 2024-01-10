import React, { useState } from "react";
//base css
import "codemirror/lib/codemirror.css";

//theme css
import "codemirror/theme/material.css";

import "codemirror/mode/xml/xml";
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
  // const [open, setOpen] = useState(true);
  const handleChange = (editor, data, value) => {
    onChange(value);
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
        <button
          type="button"
          className="expand-collapse-btn"
          onClick={() => setOpen((prevOpen) => !prevOpen)}
        >
          {open && <i className="fa-solid fa-pen-fancy fa-xl"></i>}
        </button>
      </div>
      <ControlledEditor
        onBeforeChange={handleChange}
        value={value}
        className="code-mirror-wrapper"
        options={{
          lineWrapping: true,
          lint: true,
          mode: language,
          lineNumbers: true,
          theme: "material",
        }}
      />
    </div>
  );
};

export default Editor;
