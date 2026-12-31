---
name: place
description: >-
  Detect separate UI elements from a screenshot (PNG, JPG, WebP) or existing
  code, then move, reshape, rotate, layer, add/delete boxes, and pin AI notes
  visually. Images or code only — no video or PDFs. Use when invoking `/place`
  or rearranging layouts visually.
---

# Place — Interactive Multi-Element Layout Placer

Use this skill whenever the user invokes `/place` or uploads a screenshot /
describes a layout and wants to freely move, reshape, rotate, and layer
separate UI elements.

---

## Step 1 — Detect Elements & Build Artifact (Fast Path)

- **Supported inputs:** static image screenshots (`png`, `jpg`, `jpeg`, `webp`)
  or existing project code / layout description.
- **Unsupported media (video, PDF, audio, etc.):** do not attempt to extract
  frames or parse it — tell the user `/place` supports screenshots (images) or
  existing code only, and ask for a screenshot instead.
- **Estimate elements:** inspect the screenshot (or component/CSS) and build a
  compact JSON array of distinct elements in stage percentages:
  `[{"id":"box-1","label":"Header","left":8,"top":6,"width":84,"height":12,"rotate":0,"zIndex":1}, ...]`
- **Do NOT hand-write the HTML/JS or emit base64 tokens.** Instead, write the
  elements JSON to `<outDir>/place-elements.json` and run the prebuilt generator
  script located next to this `SKILL.md` (`<skillDir>`):

  **Cross-platform (Windows, macOS, Linux — Node.js):**
  ```bash
  node "<skillDir>/build.mjs" --out "<outDir>/place.html" --image "<uploadedImagePath>" --elements-file "<outDir>/place-elements.json"
  ```
  *(Omit `--image` for a clean `880 × 495` stage in code/description mode. On Windows without Node.js, you can run `powershell -ExecutionPolicy Bypass -File "<skillDir>\build.ps1" -OutPath "<outDir>\place.html" -ImagePath "<uploadedImagePath>" -ElementsFile "<outDir>\place-elements.json"` instead.)*

  The script inlines the faint reference screenshot, locks `aspect-ratio` 1:1,
  and outputs a zero-CDN, self-contained placer with Move/Pin modes, drag,
  rotation-aware resize (`Shift` locks aspect), rotate (`-180°..180°` + `0°`
  reset), Front/Back layering, `+ Add`, `Delete`, `Undo`, `Reset`, and
  `Copy for AI` (with clipboard fallback).

## Step 2 — Present the Widget

- **Antigravity (inline embed):**
  1. Write the file to `<artifactDir>/place.html`.
  2. Register metadata with a 1-line edit replacing `<!-- BUILD_STAMP -->` with
     `<!-- READY -->` and `ArtifactMetadata: { UserFacing: true, RequestFeedback: false, Summary: "Interactive multi-element layout placer" }`.
  3. Embed inline in your reply:
     ```
     <agent-embed src="file:///<artifactDir>/place.html"></agent-embed>
     ```
- **Other IDEs & CLIs (Claude Code, Cursor, Codex, Windsurf, VS Code):**
  Write the file to a temp/scratch path (e.g. `.freehand-ui/place.html` or OS
  temp dir), open it in the user's browser (or share the clickable `file:///`
  link), and invite them to click **Copy for AI** and paste the result back in
  chat.

---

## Step 3 — Apply the New Layout Directly to the Project Codebase

When the user pastes the `Copy for AI` block (note + `{ stage, elements, pins }` JSON):
- **Edit the real project files directly:** locate the matching component,
  markup, or stylesheet in the active workspace and apply the layout and
  animation changes there (do **not** stop at a throwaway chat preview unless
  explicitly asked or there is no workspace codebase).
- Follow the user's overall note and every localized pin instruction in `pins`
  (treating pins as instructions targeting whatever sits at `(x%, y%)`, never as
  literal UI text).
- Use `stage.w` and `stage.h` to preserve exact aspect ratio, and map each
  element's final `{ left, top, width, height, rotate, zIndex }` (including any
  added or deleted elements) back to the corresponding JSX/CSS rules in the
  project, preserving clean responsive behavior on narrow/mobile viewports.
