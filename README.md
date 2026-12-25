# app-document-archive

Browse, approve, audit and export local document revisions, and monitor their output jobs.

Use the browser app with sample files only. Enforce permissions separately on the host.

Install the tagged source with abapGit in its own package. Use the paired -702 tag on older systems. Run `npm ci` and `npm test` on Node 22. Checks use synthetic data and transpiled ABAP. Target system activation remains unverified.

## Two pages, one app

- [Document Archive](https://abap-documents.github.io/app-document-archive/): store a file under the same document ID to add a revision. Approval applies only to the selected bytes.
- [Output Manager](https://abap-documents.github.io/app-document-archive/output-manager/): use Queue output on an approved archive revision, then simulate a failure, retry or confirm receipt.

Both pages run the same `web/editor.mjs` on the same records in `web/vault.mjs`. The Output Manager was the separate repository app-output-manager until 0.2; it shared these files byte for byte.

Use `node --test browser.test.mjs` for state tests.

The pages share an IndexedDB database with Studio. Search covers metadata and small text attachments, not binary PDF content. Browser storage can be cleared or modified by the user. Retention and actor names are demonstrations. No authentication, external mail, print jobs or legally binding receipts are provided. A receipt is a random identifier. Export files and audit JSON before clearing local data.

## ABAP helpers

`zabapdoc_cl_adoc_arch_ui=>allowed` and `zabapdoc_cl_adoc_out_ui=>allowed` answer whether an action is available in a state, for a host that wants the same rules in ABAP. The browser pages do not call them: their rules are the table in `web/vault.mjs`. The ABAP tables are narrower: they do not know the simulated failure or the purge.
