# 🧩 Frontend Code Playground

<p align="center">
  <img src="READMEASSETS/demo-logo.png" alt="Frontend Code Playground Logo" width="100%"/>
</p>

**Frontend Code Playground** is a browser-based HTML, CSS, and JavaScript playground built with React. It combines three live code editors with a sandboxed preview, browser-side diagnostics, and a copyable debugging prompt for your favorite coding agent or LLM.

The application runs entirely in the browser, using localStorage to persist code across sessions without requiring a backend or user authentication.

---

## 🚀 Live Deployment

🌐 **Live URL:**

> [https://frontend-code-playground.aniketbhadra.workers.dev/](https://frontend-code-playground.aniketbhadra.workers.dev/)

---

## What the Project Does

Frontend Code Playground lets you write HTML, CSS, and JavaScript in separate editors and see the combined result in a live preview.

The app implements:

- Three CodeMirror editors for HTML, CSS, and JavaScript
- A sandboxed preview rebuilt 250 ms after the last edit
- HTML diagnostics powered by `parse5`
- CSS syntax and browser-support diagnostics powered by `PostCSS` and `CSS.supports()`
- Runtime JavaScript error, promise rejection, and failed resource monitoring inside the preview
- A "Fix This" dialog that copies a ready-to-use debugging prompt with your code and diagnostics
- Editor copy/paste controls, collapsible editors, and a resizable editor/preview split
- Automatic saving to browser `localStorage`
- Responsive layouts for desktop, tablet, and mobile screens

---

## 📸 Preview

### 🏠 Code Playground Workspace

<img src="READMEASSETS/demo-preview.png" alt="Frontend Code Playground Workspace" width="100%"/>

_Three editors, live output, and preview diagnostics in one workspace._

---

## 🎞️ Interactive Previews

### 🔑 Getting Started

<img src="READMEASSETS/GIFs/demo-01.gif" alt="Writing HTML, CSS, and JavaScript and watching the preview update" width="100%"/>

_Edit HTML, CSS, and JavaScript; the preview updates after a 250 ms pause._

### 🐞 Debugging with Fix This

<img src="READMEASSETS/GIFs/demo-02.gif" alt="Opening diagnostics, adding optional details, and copying a fix prompt" width="100%"/>

_Trigger an issue, expand the diagnostics list, add optional notes, and copy the Fix This prompt._

---

## 📷 Additional Screenshots

### Code Editor Workspace

<img src="READMEASSETS/demo-01.png" alt="HTML, CSS, and JavaScript editor workspace" width="100%"/>

_Three CodeMirror editors with syntax modes, line numbers, and material theme._

### Preview Diagnostics

<img src="READMEASSETS/demo-02.png" alt="Expanded preview diagnostics list" width="100%"/>

_Issue summary with the full expandable diagnostics list._

### Fix This Dialog

<img src="READMEASSETS/demo-03.png" alt="Fix This dialog with optional details field" width="30%"/>

_Optional details field and clear prompt contents before copying._

### Resizable and Collapsible Editors

<img src="READMEASSETS/demo-04.png" alt="Collapsed editors and resized preview area" width="100%"/>

_Collapse editors and drag or use the keyboard to resize the editor area._

### Mobile Responsive Design

<img src="READMEASSETS/demo-05.png" alt="Frontend Code Playground on a mobile screen" width="70%"/>

_Stacked editors, wrapping diagnostics, and touch-friendly controls on mobile._

---

## ✨ Core Features

- **Code Editors**
  - HTML (`htmlmixed`), CSS, and JavaScript modes
  - Line numbers, line wrapping, and CodeMirror material theme
  - Copy and Paste buttons per editor with failure messages
  - Collapsible editors with compact collapsed strips

- **Live Preview**
  - 250 ms debounce after code changes
  - Runs inside an iframe with `sandbox="allow-scripts"`
  - CSS added through a `<style>` tag and JavaScript added through a `<script>` tag
  - Preview content is supplied through `srcDoc`

- **Preview Diagnostics**
  - HTML parse errors and missing closing tags detected with `parse5`
  - CSS syntax errors and unsupported declarations detected with `PostCSS` and `CSS.supports()`
  - Runtime JavaScript errors, unhandled promise rejections, and failed script or stylesheet loads reported from inside the iframe
  - Duplicate runtime issues removed, capped at the last 30 issues, with each message limited to 1000 characters
  - Diagnostics shown in an issue count with an expandable list

- **Fix This Prompt**
  - Optional details field for describing what to fix or change
  - Copies a prompt containing a fixed debugging instruction, your details or the default request, all current diagnostics, and the full HTML, CSS, and JavaScript
  - Does not call an AI service or apply fixes automatically

- **Persistence**
  - HTML, CSS, and JavaScript saved as JSON in browser `localStorage`
  - Keys use the `codepen-clone-` prefix

- **Responsive Layout**
  - Editors sit side by side on desktop and stack vertically on smaller screens
  - Editor/preview split starts at 55% and is clamped between 20% and 75%
  - Resize by pointer drag or keyboard: Arrow keys move 5%, Home goes to 20%, End goes to 75%
  - Toolbar buttons wrap and the Fix This dialog fits and scrolls on small screens

---

## 🛠 Tech Stack

### Frontend

- React 18.2.0 and ReactDOM 18.2.0
- CodeMirror 5.65.16
- react-codemirror2 7.3.0
- parse5 6.0.1
- PostCSS 8.4.33
- Create React App with react-scripts 5.0.1
- Plain CSS
- Browser APIs: iframe `srcDoc`, `postMessage`, `localStorage`, and Clipboard API
- Font Awesome icon kit loaded in `public/index.html`

### Backend

- None — the app runs entirely in the browser

---

## 🧩 Architecture Overview

- `src/components/App.js` manages the HTML, CSS, and JavaScript values through `useLocalStorage`, along with editor collapse flags and the editor/preview split size. It renders three `Editor` components, the resize divider, and `PreviewPane`.
- `src/components/Editor.js` wraps CodeMirror for each language and provides Copy, Paste, and collapse controls.
- `src/components/PreviewPane.js` debounces preview updates by 250 ms, calls `preparePreview`, renders the sandboxed iframe, listens for runtime diagnostic messages, displays issues, and manages the Fix This dialog.
- `src/components/preview.js` parses HTML with `parse5`, validates CSS with `PostCSS` and `CSS.supports()`, injects the monitor script, and returns `{ id, srcDoc, issues, html, css, js }`.
- The iframe runs the injected monitor before the editor JavaScript. Runtime messages are validated in `PreviewPane` and stored in `runtimeIssues`, then combined with `preview.issues` for display.
- `src/components/hooks/useLocalStorage.js` reads and writes JSON values using the `codepen-clone-` key prefix.
- `src/index.css` contains the layout, modal, editor, and responsive styles.

---

## 🔧 Local Setup

### Prerequisites

- Node.js and npm
- A modern browser with iframe, `localStorage`, and Clipboard API support

### Installation

```bash
git clone https://github.com/aniket-bhadra/frontend-code-playground.git
cd frontend-code-playground
npm install
```

### Run Locally

```bash
npm start
```

- App: [http://localhost:3000](http://localhost:3000)

### Production Build

```bash
npm run build
```

---

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit clear, focused changes
4. Open a pull request with context

---

## 📬 Contact

**Maintainer:** Aniket Bhadra

- GitHub - [https://github.com/aniket-bhadra](https://github.com/aniket-bhadra)
- LinkedIn - [https://www.linkedin.com/in/aniket-bhadra/](https://www.linkedin.com/in/aniket-bhadra/)
- Email - [aniketbhadra2@gmail.com](mailto:aniketbhadra2@gmail.com)

---

Built with React, CodeMirror, parse5, and PostCSS.
