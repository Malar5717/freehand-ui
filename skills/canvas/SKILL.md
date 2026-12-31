---
name: canvas
description: >-
  Draw, smooth strokes, and pin AI instructions directly on a screenshot
  (PNG, JPG, WebP) or blank canvas, then turn your sketch into real SVG, CSS,
  or code. Images only — no video or PDFs. Use when invoking `/canvas` or
  sketching UI changes.
---

# Canvas — Interactive Drawable Canvas

Use this skill whenever the user invokes `/canvas` or asks for a drawable
canvas over a screenshot or blank sheet.

---

## Step 1 — Validate Input & Build Artifact (Fast Path)

- **Supported inputs:** static image screenshots (`png`, `jpg`, `jpeg`, `webp`)
  or no attachment (blank `880 × 495` dot-grid sheet).
- **Unsupported media (video, PDF, audio, etc.):** do not attempt to extract
  frames or parse it — tell the user `/canvas` supports screenshots (images) or
  a blank canvas only, and ask for a screenshot instead.
- **Do NOT hand-write the HTML/JS or emit base64 tokens.** Instead, run the
  prebuilt generator script located next to this `SKILL.md` (`<skillDir>`):

  **Cross-platform (Windows, macOS, Linux — Node.js):**
  ```bash
  node "<skillDir>/build.mjs" --out "<outDir>/canvas.html" --image "<uploadedImagePath>"
  ```
  *(Omit `--image` for a blank sheet. On Windows without Node.js, you can run `powershell -ExecutionPolicy Bypass -File "<skillDir>\build.ps1" -OutPath "<outDir>\canvas.html" -ImagePath "<uploadedImagePath>"` instead.)*

  The script reads the image dimensions (scaling logical coordinates to max
  `720px`), inlines the image as a data URI, locks `aspect-ratio` 1:1, and
  outputs a zero-CDN, self-contained HTML widget with ink color, Thin/Normal/Bold
  presets, Draw/Pin modes, Smooth, Undo, Clear, Save PNG (with fallback), and
  Copy for AI (with RDP simplification + clipboard fallback).

## Step 2 — Present the Widget

- **Antigravity (inline embed):**
  1. Write the file to `<artifactDir>/canvas.html`.
  2. Register metadata with a 1-line edit replacing `<!-- BUILD_STAMP -->` with
     `<!-- READY -->` and `ArtifactMetadata: { UserFacing: true, RequestFeedback: false, Summary: "Interactive drawable canvas" }`.
  3. Embed inline in your reply:
     ```
     <agent-embed src="file:///<artifactDir>/canvas.html"></agent-embed>
     ```
- **Other IDEs & CLIs (Claude Code, Cursor, Codex, Windsurf, VS Code):**
  Write the file to a temp/scratch path (e.g. `.freehand-ui/canvas.html` or OS
  temp dir), open it in the user's browser (or share the clickable `file:///`
  link), and invite them to click **Copy for AI** and paste the result back in
  chat.

---

## Step 3 — Apply the Sketch Directly to the Project Codebase

When the user replies with a pasted `Copy for AI` block (note + sketch JSON) or
an uploaded drawn PNG:
- **Edit the real project files directly:** locate the matching component,
  markup, or stylesheet in the active workspace and implement the changes there
  (do **not** stop at a throwaway chat preview unless explicitly asked or there
  is no workspace codebase).
- Treat every entry in `pins` as a **localized instruction for the AI** anchored
  to `(x, y)` on the screenshot (e.g. *"should wobble"* next to a heading means
  add a wobble animation to that heading — do NOT render the text `"should wobble"`
  into the UI).
- Translate `strokes` into clean SVG, CSS, or animation code matching the
  project's aesthetic, **preserving the exact `w / h` aspect ratio** from the
  exported coordinates.
- If an uploaded PNG appears blank (no drawn strokes), tell the user right away
  and invite them to paste **Copy for AI** instead.
