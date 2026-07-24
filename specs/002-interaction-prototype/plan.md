# 002 Implementation Plan

status: accepted-waiting-human-start

1. At explicit start, lock the stable web-runtime baseline from official documentation and add one
   deterministic prototype route without disturbing the current CLI scripts.
2. Introduce fixture projects/items and the UI-facing `move_item` action seam; browser components
   remain independent of `src/storage/json-files.ts`.
3. Build the semantic four-week matrix and non-modal inspector.
4. Land pointer movement through one public browser RED → GREEN cycle.
5. Land the keyboard-equivalent movement through a separate public RED → GREEN cycle using the same
   action seam.
6. Add themes and user-preference fallbacks, then collect automation artifacts and separate human
   UAT.

No implementation step may begin before a new explicit human start instruction.

