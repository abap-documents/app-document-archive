import assert from 'node:assert/strict';
import {transition} from './web/vault.mjs';
assert.equal(transition('draft','approve'),'approved');
assert.equal(transition('failed','retry'),'queued');
assert.equal(transition('queued','dispatch'),'sent');
assert.throws(()=>transition('cancelled','retry'));
assert.throws(()=>transition('draft','issue'));
