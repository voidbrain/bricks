### Fixed
- The code editor's inner copy of DOMPurify is replaced by 3.5.1 in the catalogue's build. A project that uses `code-view` does the same: `"overrides": { "dompurify": "3.5.1" }`, and `node node_modules/@voidbrain/bricks/tools/editor-library.mjs` before its build; `--check <built folder>` refuses a build that still carries another version (B-092-T02).
