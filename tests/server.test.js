const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../server');

const app = createApp();

test('GET /health returns service status', async () => {
  const server = app.listen(0);
  const { port } = server.address();
  const response = await fetch(`http://127.0.0.1:${port}/health`);
  const body = await response.json();
  server.close();

  assert.equal(response.status, 200);
  assert.equal(body.status, 'ok');
  assert.ok(Array.isArray(body.skills));
});

test('POST /api/revision/process returns structured revision payload', async () => {
  const server = app.listen(0);
  const { port } = server.address();

  const response = await fetch(`http://127.0.0.1:${port}/api/revision/process`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      documentId: 'doc-1',
      title: 'Sample Draft',
      content: 'This is a sample editorial draft paragraph with enough content to pass validation checks. It keeps author intent intact.',
      comments: [
        { id: 'c1', text: 'Tighten the conclusion.', resolved: false },
        { id: 'c2', text: 'Typo fixed previously.', resolved: true }
      ],
      state: 'NEW'
    })
  });

  const body = await response.json();
  server.close();

  assert.equal(response.status, 200);
  assert.equal(typeof body.rewritten, 'string');
  assert.equal(typeof body.summary, 'string');
  assert.ok(Array.isArray(body.changesMade));
  assert.ok(Array.isArray(body.resolvedComments));
  assert.ok(Array.isArray(body.remainingIssues));
  assert.ok(Array.isArray(body.memoryCandidates));
  assert.equal(typeof body.qualityScore, 'object');
  assert.equal(typeof body.revisionMetadata, 'object');
});
