import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const rulesContent = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');

test('firestore.rules includes rules_version = 2 and default-deny catch-all', () => {
  assert.match(rulesContent, /rules_version\s*=\s*'2'/);
  assert.match(rulesContent, /match\s+\/\{document=\*\*\}\s*\{\s*allow read, write:\s*if false;\s*\}/);
});

test('firestore.rules enforces email_verified and strict ownership helpers', () => {
  assert.match(rulesContent, /request\.auth\.token\.email_verified\s*==\s*true/);
  assert.match(rulesContent, /function isOwner\(userId\)\s*\{\s*return isVerifiedUser\(\) && request\.auth\.uid == userId;\s*\}/);
});

test('firestore.rules blocks user enumeration and arbitrary snapshot IDs', () => {
  assert.match(rulesContent, /match \/users\/\{userId\}[\s\S]*allow list:\s*if false;/);
  assert.match(rulesContent, /match \/progress\/\{snapshotId\}[\s\S]*snapshotId == 'main'/);
  assert.match(rulesContent, /match \/progress\/\{snapshotId\}[\s\S]*allow list:\s*if false;/);
});

test('firestore.rules protects syncLogs queries with resource.data.ownerId check and immutability', () => {
  assert.match(
    rulesContent,
    /match \/syncLogs\/\{logId\}[\s\S]*allow list:\s*if isOwner\(userId\) && resource\.data\.ownerId == request\.auth\.uid;/
  );
  assert.match(
    rulesContent,
    /match \/syncLogs\/\{logId\}[\s\S]*allow update, delete:\s*if false;/
  );
});

test('firestore.rules validates hasAll, hasOnly, immutable owner/createdAt, and bounded sizes', () => {
  assert.match(rulesContent, /data\.keys\(\)\.hasAll\(/);
  assert.match(rulesContent, /data\.keys\(\)\.hasOnly\(/);
  assert.match(rulesContent, /affectedKeys\(\)\.hasOnly\(/);
  assert.match(rulesContent, /request\.resource\.data\.createdAt == request\.time/);
  assert.match(rulesContent, /request\.resource\.data\.updatedAt == request\.time/);
  assert.match(rulesContent, /wordProgress\.size\(\) <= 2000/);
  assert.match(rulesContent, /notes\.size\(\) <= 1000/);
});
