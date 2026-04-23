# Document Bugs Diagnosis — FreightMind

Generated: 2026-04-23

---

## Bug 1: POD Viewer doesn't open as lightbox

### Component rendering proof thumbnails
`client/src/pages/ShipmentManagementPage.tsx` — lines 1231–1268

### Current click behaviour
The proof thumbnails are wrapped in `<a href={url} target="_blank">` anchor tags:
```tsx
<a href={shipment.pickupProofUrl} target="_blank" rel="noopener noreferrer">
  <img src={shipment.pickupProofUrl} ... />
</a>
```
Clicking opens the image in a **new browser tab**, not a lightbox modal.
Browsers may block the pop-up if the URL is a CloudFront/S3 path.

### Modal component
No modal/lightbox component exists for proof images. **Fix: create `ProofViewer.tsx`.**

### Image URLs
URLs are stored directly from upload (CloudFront CDN absolute paths or
local `/uploads/` relative paths). No CORS issue reading them in-browser.

---

## Bug 2: Document generation fails from shipment page

### Active endpoint
`app.post("/api/documents/generate", ...)` — `server/routes/index.ts` line 7241.
(A separate documents router exists at `server/routes/documents.ts` but uses
`req.isAuthenticated()` / `req.user` which are Passport.js-specific. The inline
route correctly uses `req.session.user` — **this is the active handler**.)

### Root cause — streaming race condition
1. Line 7315: `doc.pipe(res)` — response headers are committed immediately.
2. Any error thrown AFTER line 7315 (during PDF content generation) reaches
   the `catch` block at line 7660 which calls `res.status(500).json(...)`.
   **This crashes silently** because headers are already sent — Express logs
   "Cannot set headers after they are sent" and the response stream is corrupted.
3. Result: the browser receives a partial/empty binary blob that fails the
   `blob.size > 0` check, falls to the generic catch with `new Error('Generation failed')`
   and the user sees a useless toast.

### Frontend error suppression
`handleDownloadDocument` (ShipmentManagementPage.tsx line 588):
```tsx
} catch {                                    // ← no error variable bound
  toast({ title: 'Error', description: 'Failed to generate document...' });
}
```
The original server error message is fully discarded.

### Fix
Convert the inline PDF generator from streaming (`doc.pipe(res)`) to
**Buffer mode** (collect into `chunks[]`, send via `res.send(buffer)` AFTER
`doc.end()`). All errors occurring during generation can then be caught and
returned as proper JSON 500 responses.

---

## Bug 3: 2 blank pages in generated PDFs

### Inline PDF generator (server/routes/index.ts ~7640–7660)

**Root cause — footer drawn at absolute y near page bottom updates `doc.y`**

After signature line at `curY += 18` (~760):
```js
const footerY = PAGE_H - 40;           // = 841.89 - 40 = 801.89
doc.text(footerLeft, 40, footerY + 14, { ... });
// pdfkit updates doc.y ≈ footerY + 14 + 11pt line-height ≈ 826
```
Since `826 > page.height - margin (791)`, pdfkit internally marks the page as
overflowed and prepends an auto-added **trailing blank page** when `doc.end()`
is called.

**Fix**: collect PDF into a Buffer; after content is drawn but before `doc.end()`,
set `doc.y = footerY` so pdfkit's cursor is within the page bounds.

### Class-based PDF generator (server/utils/pdfGenerator/pdfGenerator.ts)

**Root cause — `createTermsSection` has no page-overflow guard**

`createTermsSection` (line 534) uses pdfkit auto-flow (`doc.text(...)` with
no explicit y). When many terms fields are populated, pdfkit auto-adds a page
mid-section. `createSignatureSection` (line 594) then sees `doc.y` at the top
of a fresh page, passes its own height check, and renders signatures normally —
but the auto-added terms page may be half-blank, creating an ugly blank page
between content and signatures.

**Fix**: add a page-overflow guard at the top of `createTermsSection`.

---

## Summary table

| # | Bug | File | Root cause | Fix |
|---|-----|------|-----------|-----|
| 1 | POD viewer no modal | ShipmentManagementPage.tsx | `<a target="_blank">` instead of lightbox | Create ProofViewer component |
| 2 | Document generation fails silently | server/routes/index.ts | `doc.pipe(res)` before generation; errors can't send JSON after headers committed | Switch to Buffer mode |
| 3a | Trailing blank page | server/routes/index.ts | `doc.text()` at absolute y=815 pushes `doc.y` past bottom margin | Reset `doc.y` to safe value after footer |
| 3b | Mid-doc blank page | pdfGenerator.ts `createTermsSection` | No page break guard; pdfkit auto-overflows | Add height check before terms content |
