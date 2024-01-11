import { useState, useEffect } from "react";
import Editor from "./Editor";
import useLocalStorage from "./hooks/useLocalStorage";

import "../index.css";

function App() {
  const [html, setHtml] = useLocalStorage("html", "");
  const [css, setCss] = useLocalStorage("css", "");
  const [js, setJs] = useLocalStorage("js", "");
  const [srcDoc, setSrcDoc] = useState("");
  const [openButtonHtml, setOpenButtonHtml] = useState(true);
  const [openButtonCss, setOpenButtonCss] = useState(true);
  const [openButtonJs, setOpenButtonJs] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSrcDoc(`
      <html> 
        <body> ${html} </body>
        <style>${css} </style>
        <script>${js} </script>
      </html>
    `);
    }, 250);

    return () => clearTimeout(timeout);
  }, [html, css, js]);

  return (
    <>
      {/* modal code------------------------------------------------------------------------------------------------*/}
      <div id="myModal" className="modal">
        <div className="modal-content">
          <p>
            Oops! This code editor is designed for larger screens. Please try
            switching to desktop mode, or open it on a laptop or PC. Sorry for
            the inconvenience.
          </p>
          <p>
            Open the code editor on your desktop or laptop to close this window.
          </p>
        </div>
      </div>
      {/* ---------------------------------------------------------------------------------------------------------------*/}

      <div className="pane top-pane">
        {openButtonHtml ? (
          <Editor
            language="xml"
            displayName="HTML"
            value={html}
            onChange={setHtml}
            open={openButtonHtml}
            setOpen={setOpenButtonHtml}
            displayIcon="/"
          />
        ) : (
          <div style={{ marginRight: "3px" }}>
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
          <div style={{ marginRight: "3px" }}>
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
          <div style={{ marginRight: "3px" }}>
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
      <div className="pane output">
        <iframe
          srcDoc={srcDoc}
          title="output"
          sandbox="allow-scripts"
          frameBorder="0"
          width="100%"
          height="100%"
        />
      </div>
    </>
  );
}

export default App;
