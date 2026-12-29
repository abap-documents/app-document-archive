# Changes

## 0.2.1

- An opened history stays open, and the keyboard stays in the record it was used in. Every action, and every return to the browser window, drew the list anew: histories closed, the focus went back to the top of the page, and the first click after a change of window could be lost.
- The search looks at the content of the records only. Words such as "notes", "state" or "file" found every record, because the names of the stored fields were searched too, and so did parts of internal IDs.
- A full browser storage is named as that, with what to do.
- The retention shows the time from which a cancelled revision can be purged. "Retain through" and a date promised the whole day.
- `page.test.mjs` checks both pages in Chromium.
- The content of both pages lies in a main area for screen readers.

## 0.2.0

- A missing actor and a file that does not match its checksum are reported separately. Both showed "Actor required or file changed".
- A simulated destination is stored without the spaces around it.

Include the Output Manager: its page is served under `output-manager/` and `zabapdoc_cl_adoc_out_ui` moves here unchanged from app-output-manager 0.1.0. Migration: remove that package before pulling this release.

A document ID with spaces around it continues the revisions of that document: storing a file under "INV-1 " began a second chain at revision 1 next to INV-1. The ID is stored without the spaces.

The receipt of a sent output can be confirmed after the archived file was purged. Confirm receipt stopped there with "Cannot read properties of undefined (reading 'arrayBuffer')", because the checksum of the removed file was computed first.

## 0.1.0

Archive action availability. Use the browser app with sample files only. The ABAP helper controls action availability. Enforce permissions separately on the host.
