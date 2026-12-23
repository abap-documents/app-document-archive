# app-document-archive

Browse, approve, audit and export local document revisions.

Use the browser app with sample files only. The ABAP helper controls action availability. Enforce permissions separately on the host.

Install the tagged source with abapGit in its own package. Use the paired -702 tag on older systems. Run `npm ci` and `npm test` on Node 22. Checks use synthetic data and transpiled ABAP. Target system activation remains unverified.

[Open Document Archive](https://abap-documents.github.io/app-document-archive/). Serve both web directories under their repository names on the same origin. Use node --test browser.test.mjs for state tests.

Store a file under the same document ID to add a revision. Approval applies only to the selected bytes. The apps share an IndexedDB database with Studio. Search covers metadata and small text attachments, not binary PDF content. Browser storage can be cleared or modified by the user. Retention and actor names are demonstrations. No authentication, external mail, print jobs or legally binding receipts are provided. Export files and audit JSON before clearing local data.
