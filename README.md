# Omni Content Writer — AI Editorial Intelligence Platform

Production-oriented MCP-compatible editorial intelligence platform combining **Google Apps Script queue orchestration** and a **Node.js agent server**.

## Architecture

Google Apps Script → MCP/Agent Server (Node.js/Express) → Gemini API → Memory + Revision Engine → Google Docs/Drive

## Features

- Drive-based ingestion, queue orchestration, archive/failure handling (Apps Script)
- Revision intelligence with author-voice preservation
- Structured JSON memory system with confidence, source, deduplication, timestamps
- Document version tracking (save original + every revision + rollback + diffs)
- Comment resolution workflow with unresolved tracking/history
- Modular agent chain: planner, revision, comment, memory, compliance, quality
- MCP-style dynamically loaded skill modules
- Safety checks: prompt injection, malformed JSON, duplicate paragraphs, incomplete output
- Retry logic with exponential backoff and Gemini quota-friendly retrying
- Structured quality scoring and revision metadata

## Project structure

See required structure under:
- `apps-script/`
- `agents/`
- `skills/`
- `prompts/`
- `memory/`
- `utils/`
- `history/`, `logs/`, `revisions/`

## Environment setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create env file:
   ```bash
   cp .env.example .env
   ```
3. Update values in `.env` (Gemini key, shared secret, paths).

## Run

```bash
npm start
```

Health check:
```bash
curl http://localhost:8080/health
```

## API examples

### Revision request

```bash
curl -X POST http://localhost:8080/api/revision/process \
  -H "Content-Type: application/json" \
  -H "x-shared-secret: replace_with_shared_secret" \
  -d '{
    "documentId": "doc-123",
    "title": "Quarterly Product Update",
    "content": "Original document body with enough detail for editorial revision and quality scoring.",
    "comments": [{"id":"1","text":"Clarify KPI section","resolved":false}],
    "state": "NEW"
  }'
```

### Example revision response

```json
{
  "rewritten": "...",
  "summary": "...",
  "changesMade": [],
  "resolvedComments": [],
  "remainingIssues": [],
  "memoryCandidates": [],
  "qualityScore": {
    "grammar": 0,
    "clarity": 0,
    "consistency": 0,
    "toneAlignment": 0,
    "commentResolutionQuality": 0,
    "hallucinationRisk": 0,
    "overall": 0
  },
  "revisionMetadata": {}
}
```

## Apps Script deployment guide

1. Open `apps-script/setup.md` and copy files into your Apps Script project.
2. Set Script Properties:
   - `SOURCE_FOLDER_ID`
   - `ARCHIVE_FOLDER_ID`
   - `FAILURE_FOLDER_ID`
   - `MCP_ENDPOINT`
   - `MCP_SHARED_SECRET`
3. Run `scheduleQueueTrigger` once to register periodic processing.

## Cloud Run / Railway readiness

- Server binds on configurable `PORT`
- Stateless API with file-backed memory/history directories configurable by env vars
- Can be paired with mounted persistent volumes or external storage

## Testing

```bash
npm test
```
