import { useState } from "react";
import Editor from "./Editor";
import PreviewPane from "./PreviewPane";
import useLocalStorage from "./hooks/useLocalStorage";

import "../index.css";

const minEditorSize = 20;
const maxEditorSize = 75;

function App() {
  const [html, setHtml] = useLocalStorage("html", "");
  const [css, setCss] = useLocalStorage("css", "");
  const [js, setJs] = useLocalStorage("js", "");
  const [editorSize, setEditorSize] = useState(55);
  const [resizing, setResizing] = useState(false);
  const [openButtonHtml, setOpenButtonHtml] = useState(true);
  const [openButtonCss, setOpenButtonCss] = useState(true);
  const [openButtonJs, setOpenButtonJs] = useState(true);

  const clampSize = (size) => Math.min(maxEditorSize, Math.max(minEditorSize, Math.round(size)));

  const resizeWithPointer = (event) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const { top, height } = event.currentTarget.parentElement.getBoundingClientRect();
    const center = event.currentTarget.offsetHeight / 2;
    setEditorSize(clampSize((event.clientY - top - center) / height * 100));
  };

  const resizeWithKeyboard = (event) => {
    const sizes = { ArrowUp: editorSize - 5, ArrowDown: editorSize + 5, Home: minEditorSize, End: maxEditorSize };
    if (!Object.hasOwn(sizes, event.key)) return;
    event.preventDefault();
    setEditorSize(clampSize(sizes[event.key]));
  };

  return (
    <>
      <div className="pane top-pane" style={{ flexBasis: `${editorSize}%` }}>
        {openButtonHtml ? (
          <Editor
            language="htmlmixed"
            displayName="HTML"
            value={html}
            onChange={setHtml}
            open={openButtonHtml}
            setOpen={setOpenButtonHtml}
            displayIcon="/"
          />
        ) : (
          <div className="collapsed-editor">
            <i
              className="fa-brands fa-openid fa-xl collapse-button"
              onClick={() => setOpenButtonHtml((prev) => !prev)}
            ></i>
            <div className="minimize">
              <span className="btn-icon-html">/</span>
              <span>H</span>
              <span>T</span>
              <span>M</span>
              <span>L</span>
            </div>
          </div>
        )}

        {openButtonCss ? (
          <Editor
            language="css"
            displayName="CSS"
            value={css}
            onChange={setCss}
            open={openButtonCss}
            setOpen={setOpenButtonCss}
            displayIcon="*"
          />
        ) : (
          <div className="collapsed-editor">
            <i
              className="fa-brands fa-openid fa-xl collapse-button"
              onClick={() => setOpenButtonCss((prev) => !prev)}
            ></i>
            <div className="minimize">
              <span className="btn-icon-css">*</span>
              <span>C</span>
              <span>S</span>
              <span>S</span>
            </div>
          </div>
        )}

        {openButtonJs ? (
          <Editor
            language="javascript"
            displayName="JS"
            value={js}
            onChange={setJs}
            open={openButtonJs}
            setOpen={setOpenButtonJs}
            displayIcon="()"
          />
        ) : (
          <div className="collapsed-editor">
            <i
              className="fa-brands fa-openid fa-xl collapse-button"
              onClick={() => setOpenButtonJs((prev) => !prev)}
            ></i>
            <div className="minimize">
              <span className="btn-icon-js">()</span>
              <span>J</span>
              <span>S</span>
            </div>
          </div>
        )}
      </div>
      <div
        className={`preview-divider${resizing ? " resizing" : ""}`}
        role="separator"
        aria-label="Resize editors and preview"
        aria-controls="preview-pane"
        aria-valuemin={100 - maxEditorSize}
        aria-valuemax={100 - minEditorSize}
        aria-valuenow={100 - editorSize}
        tabIndex={0}
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          setResizing(true);
        }}
        onPointerMove={resizeWithPointer}
        onLostPointerCapture={() => setResizing(false)}
        onKeyDown={resizeWithKeyboard}
      />
      <PreviewPane html={html} css={css} js={js} />
    </>
  );
}

export default App;
