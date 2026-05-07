require('dotenv').config();

const express = require('express');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const logger = require('./utils/logger');
const { parseJsonSafe } = require('./utils/safetyChecks');
const { AsyncQueue } = require('./utils/asyncQueue');
const { validateRevisionPayload } = require('./middleware/requestValidation');
const { createRateLimiter } = require('./middleware/rateLimit');
const errorHandler = require('./middleware/errorHandler');
const plannerAgent = require('./agents/plannerAgent');
const revisionAgent = require('./agents/revisionAgent');
const memoryAgent = require('./agents/memoryAgent');
const commentAgent = require('./agents/commentAgent');
const complianceAgent = require('./agents/complianceAgent');
const qualityAgent = require('./agents/qualityAgent');
const { readCategory, upsertEntries } = require('./utils/memoryStore');
const { saveVersion, listVersions, compareVersions, rollbackToVersion } = require('./utils/revisionStore');
const { loadSkills } = require('./utils/skillLoader');

const queue = new AsyncQueue({ concurrency: 2 });
const lifecycleStates = ['NEW', 'PROCESSING', 'REVIEW_REQUIRED', 'COMMENTED', 'REVISION_REQUIRED', 'APPROVED', 'ARCHIVED', 'FAILED'];

const createApp = () => {
  const app = express();
  const skills = loadSkills(path.resolve(__dirname, 'skills'));
  const openApiSpec = fs.readFileSync(path.resolve(__dirname, 'openapi.yaml'), 'utf8');
  const apiRateLimit = createRateLimiter({ windowMs: 60000, max: 120 });

  app.use(express.json({ limit: '2mb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'omni-editorial-intelligence', skills: Object.keys(skills) });
  });

  app.get('/openapi.yaml', apiRateLimit, (_req, res) => {
    res.type('application/yaml').send(openApiSpec);
  });

  app.post('/api/revision/process', apiRateLimit, validateRevisionPayload, async (req, res, next) => {
    const authHeader = req.header('x-shared-secret');
    if (config.appsScriptSharedSecret && authHeader !== config.appsScriptSharedSecret) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    return queue.add(async () => {
      try {
        const { title, content, comments = [], documentId = '', state = 'NEW' } = req.body;
        const currentState = lifecycleStates.includes(state) ? state : 'NEW';

        const planner = await plannerAgent({ title, content, state: currentState });
        const commentResult = await commentAgent({ comments });
        const acceptedEdits = readCategory('acceptedEdits');
        const rejectedEdits = readCategory('rejectedEdits');
        const terminology = readCategory('terminology');

        const revision = await revisionAgent({
          title,
          content,
          comments: commentResult.unresolvedComments,
          acceptedEdits,
          rejectedEdits,
          terminology
        });

        const compliance = await complianceAgent({ original: content, rewritten: revision.rewritten || content });
        const unresolvedCount = commentResult.unresolvedComments.length;
        const resolvedCount = commentResult.resolvedComments.length;

        const qualityScore = await qualityAgent({
          original: content,
          rewritten: revision.rewritten || content,
          unresolvedComments: unresolvedCount,
          resolvedComments: resolvedCount
        });

        const originalVersion = saveVersion({
          title,
          content,
          metadata: { documentId, state: currentState, type: 'original' }
        });
        const revisedVersion = saveVersion({
          title,
          content: revision.rewritten || content,
          metadata: { documentId, state: 'REVIEW_REQUIRED', planner }
        });

        const versionDiff = compareVersions(title, originalVersion.versionId, revisedVersion.versionId);
        const revisionMetadata = {
          documentId,
          previousState: currentState,
          nextState: unresolvedCount ? 'REVISION_REQUIRED' : 'REVIEW_REQUIRED',
          planner,
          compliance,
          versions: listVersions(title),
          createdAt: new Date().toISOString()
        };

        const memoryCandidates = [
          {
            category: 'revisionHistory',
            key: `${title}:${revisedVersion.versionId}`,
            value: revisedVersion.versionId,
            confidence: 0.95,
            metadata: revisionMetadata
          },
          ...((revision.memoryCandidates || []).map((candidate) => ({
            confidence: candidate.confidence || 0.7,
            ...candidate
          })))
        ];

        await memoryAgent({ memoryCandidates, source: 'revision-workflow' });
        upsertEntries('commentHistory', commentResult.unresolvedComments.map((comment) => ({
          category: 'commentHistory',
          key: `${title}:${comment.id || comment.text}`,
          value: comment.text,
          confidence: 0.8,
          metadata: { status: 'unresolved' }
        })), 'comments');

        const response = {
          rewritten: revision.rewritten || content,
          summary: revision.summary || 'Document revised using workflow orchestration',
          changesMade: revision.changesMade || [],
          resolvedComments: commentResult.resolvedComments || [],
          remainingIssues: [
            ...(compliance.violations || []),
            ...(unresolvedCount ? ['unresolved-comments-remain'] : [])
          ],
          memoryCandidates,
          qualityScore,
          revisionMetadata: {
            ...revisionMetadata,
            diff: versionDiff.diff
          }
        };

        logger.info('Revision workflow completed', { title, documentId, state: revisionMetadata.nextState });
        return res.status(200).json(response);
      } catch (error) {
        logger.error('Revision workflow failed', { message: error.message });
        return next(error);
      }
    }).catch(next);
  });

  app.post('/api/revision/rollback', apiRateLimit, async (req, res, next) => {
    try {
      const { title, versionId } = req.body;
      const restored = rollbackToVersion(title, versionId);
      return res.json({ ok: true, restored });
    } catch (error) {
      return next(error);
    }
  });

  app.post('/api/json/validate', apiRateLimit, (req, res) => {
    const { raw } = req.body;
    const parsed = parseJsonSafe(raw);
    return res.status(parsed.ok ? 200 : 400).json(parsed);
  });

  app.use(errorHandler);
  return app;
};

if (require.main === module) {
  const app = createApp();
  app.listen(config.port, () => {
    logger.info('Server started', { port: config.port, env: config.nodeEnv });
  });
}

module.exports = { createApp };
