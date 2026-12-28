import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  evaluateCustomCriterion,
  formatApiError,
  generateDecisionAnalysis,
  generateMorePoints,
} from './server/gemini.ts';
import type {
  AnalyzeDecisionRequest,
  EvaluateCriterionRequest,
  ExpandPointsRequest,
} from './src/types/decision.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/decisions/analyze', async (req, res) => {
    try {
      const body = req.body as Partial<AnalyzeDecisionRequest>;
      if (!body.prompt || typeof body.prompt !== 'string' || body.prompt.trim().length < 4) {
        res.status(400).json({ error: 'Please describe the decision you need to make.' });
        return;
      }

      const result = await generateDecisionAnalysis({
        prompt: body.prompt,
        options: Array.isArray(body.options) ? body.options.slice(0, 4) : undefined,
        context: typeof body.context === 'string' ? body.context : undefined,
        refinement: typeof body.refinement === 'string' ? body.refinement : undefined,
        previousDecision: body.previousDecision,
      });

      res.json(result);
    } catch (error) {
      const formatted = formatApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/decisions/expand-points', async (req, res) => {
    try {
      const body = req.body as Partial<ExpandPointsRequest>;
      if (
        !body.decisionTitle ||
        !body.optionName ||
        (body.kind !== 'pros' && body.kind !== 'cons')
      ) {
        res.status(400).json({ error: 'Invalid expand request payload.' });
        return;
      }

      const points = await generateMorePoints({
        decisionTitle: body.decisionTitle,
        context: body.context ?? '',
        optionName: body.optionName,
        otherOptionNames: Array.isArray(body.otherOptionNames) ? body.otherOptionNames : [],
        kind: body.kind,
        existingTitles: Array.isArray(body.existingTitles) ? body.existingTitles : [],
      });

      res.json({ points });
    } catch (error) {
      const formatted = formatApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/decisions/evaluate-criterion', async (req, res) => {
    try {
      const body = req.body as Partial<EvaluateCriterionRequest>;
      if (
        !body.decisionTitle ||
        !body.criterionName ||
        !Array.isArray(body.options) ||
        body.options.length < 2
      ) {
        res.status(400).json({ error: 'Please provide a criterion name and at least two options.' });
        return;
      }

      const criterion = await evaluateCustomCriterion({
        decisionTitle: body.decisionTitle,
        context: body.context ?? '',
        criterionName: body.criterionName,
        criterionDescription: body.criterionDescription,
        options: body.options,
      });

      res.json({ criterion });
    } catch (error) {
      const formatted = formatApiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: { server: httpServer },
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Tiebreakr server running on http://localhost:${PORT}`);
  });
}

startServer();
