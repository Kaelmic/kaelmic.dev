# Wedding RSVP demo

This template is an anonymised portfolio demo adapted from an existing wedding album project. Names, dates, venue information, artwork, and guest data are fictional.

## Open locally
Extract all files together, then open index.html in your browser. For local development and reliable guest/dashboard synchronisation, use a static server such as VS Code Live Server or run python -m http.server 8000 from this folder. Then open http://localhost:8000. File URLs may isolate local storage between pages depending on the browser. There is no build step.

## Explore
- Open album: skip the envelope sequence and browse the page-turning album.
- Try RSVP: use the sample invitation for Sam Taylor, with a party of up to 2 people.
- You can edit an RSVP 3 times after its first submission.
- Messages: create and edit one sample guest note.
- Dashboard: view RSVP counts, search/filter the fictional guest list, inspect replies, export CSV, and hide/show guest messages.
- Reset demo: clear the interactive reply, note, and message visibility changes; restore the fictional examples.

## Data
Replies, messages, and message visibility choices are stored only in browser localStorage under mj-wedding-demo:v1. If storage is unavailable, the demo uses temporary memory. No real invitations, guest list, photos, database URL, API key, production service, or music files are included. Network requests from scripts are blocked by the page’s Content Security Policy.

This download includes the guest experience and a simplified demo dashboard styled from the original project. The dashboard uses fictional example invitations plus the interactive Sam Taylor invitation. It does not include a live database or production authentication and must not be used to collect actual wedding responses without a separate backend implementation.

## Customise
- script.js: fictional couple details, schedule, and album text.
- demo-store.js: sample invitation, reply validation, and local persistence.
- demo-controls.js and demo.css: portfolio demo toolbar.
- dashboard/: guest counts, reply table, CSV export, and message moderation. The original dashboard stylesheet is reused with local demo behaviour.
- Other CSS and loading.js: original album layout, page turns, and envelope intro.
- images/sample-art.svg: sample illustration. Replace with your own permitted artwork.
- fonts/: locally bundled fonts and licenses. Some original font families use local substitutes.

Upload this folder’s contents to a static host to share the demo. The GitHub repository and live site for the original event are not part of this package and were not modified.
