import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SatsMealError, SatsMealStore } from './src/server/store.ts';
import type { Role } from './src/shared/types.ts';

function handleError(res: Response, err: unknown): void {
  if (err instanceof SatsMealError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }
  console.error('Unhandled API error:', err);
  res.status(500).json({ error: 'Unexpected server error. Please retry.', code: 'INTERNAL_ERROR' });
}

function getBearerToken(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return undefined;
  return auth.slice('Bearer '.length).trim();
}

export function createApiRouter(store = new SatsMealStore()): express.Router {
  const router = express.Router();

  const requireRole = (allowed: Role[]) => (req: Request, res: Response, next: express.NextFunction) => {
    const token = getBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Sign in required for this action.', code: 'UNAUTHORIZED' });
      return;
    }
    const verified = store.verifySessionToken(token);
    if (!verified) {
      res.status(401).json({ error: 'Session expired. Please sign in again.', code: 'INVALID_SESSION' });
      return;
    }
    if (!allowed.includes(verified.role)) {
      res.status(403).json({
        error: `Role "${verified.role}" is not permitted for this action.`,
        code: 'FORBIDDEN',
      });
      return;
    }
    next();
  };

  router.get('/health', (_req, res) => {
    res.json({ ok: true, mode: 'sandbox' });
  });

  router.post('/auth/session', (req, res) => {
    const role = req.body?.role as Role | undefined;
    if (!role || !['sponsor', 'student', 'vendor', 'admin'].includes(role)) {
      res.status(400).json({ error: 'Choose a valid role: sponsor, student, vendor, or admin.', code: 'INVALID_ROLE' });
      return;
    }
    const session = store.issueSession(role, req.body?.label);
    res.json({ session });
  });

  router.get('/state', (_req, res) => {
    res.json(store.getSnapshot());
  });

  router.get('/impact', (_req, res) => {
    res.json({ impact: store.getImpactSummary() });
  });

  router.post('/orders', (req, res) => {
    try {
      const idempotencyKey =
        typeof req.headers['idempotency-key'] === 'string'
          ? req.headers['idempotency-key']
          : typeof req.body?.idempotencyKey === 'string'
            ? req.body.idempotencyKey
            : undefined;
      const order = store.createOrder({
        mealId: String(req.body?.mealId || ''),
        qty: Number(req.body?.qty || 1),
        sponsorNote: typeof req.body?.sponsorNote === 'string' ? req.body.sponsorNote : undefined,
        idempotencyKey,
      });
      res.status(201).json({ order });
    } catch (err) {
      handleError(res, err);
    }
  });

  router.get('/orders/:id', (req, res) => {
    try {
      const order = store.getOrder(String(req.params.id));
      res.json({ order });
    } catch (err) {
      handleError(res, err);
    }
  });

  router.post('/orders/:id/settlement', (req, res) => {
    try {
      const action = req.body?.action;
      if (!['simulate_paid', 'simulate_timeout', 'check_status', 'simulate_expire'].includes(action)) {
        res.status(400).json({ error: 'Invalid settlement action.', code: 'INVALID_ACTION' });
        return;
      }
      const order = store.settleOrder(String(req.params.id), action);
      res.json({ order });
    } catch (err) {
      handleError(res, err);
    }
  });

  router.post('/vouchers/claim', (req, res) => {
    try {
      const voucher = store.claimVoucher({
        mealId: String(req.body?.mealId || ''),
        studentAlias: typeof req.body?.studentAlias === 'string' ? req.body.studentAlias : undefined,
      });
      res.status(201).json({ voucher });
    } catch (err) {
      handleError(res, err);
    }
  });

  router.get('/vouchers/:id', (req, res) => {
    try {
      const voucher = store.getVoucher(String(req.params.id));
      res.json({ voucher });
    } catch (err) {
      handleError(res, err);
    }
  });

  router.post('/vouchers/:id/rotate', (req, res) => {
    try {
      const voucher = store.rotateVoucherToken(String(req.params.id));
      res.json({ voucher });
    } catch (err) {
      handleError(res, err);
    }
  });

  router.post('/vouchers/verify', (req, res) => {
    try {
      const voucher = store.verifyVoucher(String(req.body?.vendorId || ''), String(req.body?.code || ''));
      res.json({ voucher });
    } catch (err) {
      handleError(res, err);
    }
  });

  router.post('/vouchers/redeem', (req, res) => {
    try {
      const voucher = store.redeemVoucher(String(req.body?.vendorId || ''), String(req.body?.code || ''));
      res.json({ voucher });
    } catch (err) {
      handleError(res, err);
    }
  });

  router.post('/vendor/packages', requireRole(['vendor', 'admin']), (req, res) => {
    try {
      const pkg = store.createVendorPackage({
        vendorId: String(req.body?.vendorId || ''),
        name: String(req.body?.name || ''),
        nameHa: typeof req.body?.nameHa === 'string' ? req.body.nameHa : undefined,
        description: String(req.body?.description || ''),
        descriptionHa: typeof req.body?.descriptionHa === 'string' ? req.body.descriptionHa : undefined,
        unitSats: Number(req.body?.unitSats || 0),
        dailyCapacity: Number(req.body?.dailyCapacity || 0),
      });
      res.status(201).json({ package: pkg });
    } catch (err) {
      handleError(res, err);
    }
  });

  router.patch('/vendor/packages/:id', requireRole(['vendor', 'admin']), (req, res) => {
    try {
      const pkg = store.updateVendorPackage(String(req.params.id), {
        unitSats: req.body?.unitSats !== undefined ? Number(req.body.unitSats) : undefined,
        dailyCapacity: req.body?.dailyCapacity !== undefined ? Number(req.body.dailyCapacity) : undefined,
        active: req.body?.active !== undefined ? Boolean(req.body.active) : undefined,
      });
      res.json({ package: pkg });
    } catch (err) {
      handleError(res, err);
    }
  });

  router.post('/admin/vendors/:id/toggle', requireRole(['admin']), (req, res) => {
    try {
      const vendor = store.toggleVendorStatus(String(req.params.id));
      res.json({ vendor });
    } catch (err) {
      handleError(res, err);
    }
  });

  router.post('/admin/students/eligibility', requireRole(['admin']), (req, res) => {
    try {
      const studentEligible = store.toggleStudentEligibility(
        req.body?.eligible !== undefined ? Boolean(req.body.eligible) : undefined,
      );
      res.json({ studentEligible });
    } catch (err) {
      handleError(res, err);
    }
  });

  router.post('/demo/reset', (_req, res) => {
    res.json(store.resetDemo());
  });

  return router;
}

export function createApp(store = new SatsMealStore()): express.Express {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use('/api/v1', createApiRouter(store));
  return app;
}

const isDirectEntry =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectEntry) {
  const start = async () => {
    const app = createApp();
    const port = Number(process.env.PORT || 3000);

    if (process.env.NODE_ENV === 'production') {
      const distDir = path.resolve(process.cwd(), 'dist');
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    } else {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    }

    app.listen(port, '0.0.0.0', () => {
      console.log(`SatsMeal server listening on http://0.0.0.0:${port}`);
    });
  };

  start().catch((err) => {
    console.error('Failed to start SatsMeal server:', err);
    process.exit(1);
  });
}
