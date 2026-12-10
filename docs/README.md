# Yirmire Docs 3.0 experimental

Open `docs/index.html` via a local HTTP server from repository root. The original editor remains at `index.html`. No change to the current Pages entry point or PWA cache.

Implemented: PDF merge/extraction, JPEG/PNG to A4 PDF, receipt/declaration generator and session-only SmartFlow checklists. Files are processed locally using the existing bundled pdf-lib. Limits: 30 files, 40 MB, 300 PDF pages. PDF copying may discard document-level features and invalidate digital signatures. Keep originals. Standard Helvetica supports limited character sets; unsupported text returns an error. Camera capture depends on browser support. This is not an OCR scanner or certified signing service.

Release gates: browser E2E tests with synthetic documents; verify merge order and page extraction, accented text and receipt amount, image aspect ratio, malformed/encrypted PDFs, keyboard/mobile navigation, offline behavior and original editor regression. Audit and update bundled dependencies before promoting to production. Do not cache personal documents. Future phases: scanner perspective correction, OCR in Portuguese, integrated flows, permanent redaction and explicit opt-in encrypted storage.
