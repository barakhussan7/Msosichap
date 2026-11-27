import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { createServer as createViteServer } from 'vite';
import {
  STORAGE_BUCKETS,
  deleteImageObject,
  ensureStorageBuckets,
  getMissingSupabaseVars,
  getSignedImageUrl,
  isSupabaseStorageConfigured,
  uploadImageObject,
  type StorageBucketName,
} from './server/storage.ts';
import {
  commitFirestoreDeletes,
  commitFirestoreWrites,
  getFirebaseConfig,
  getFirestoreDoc,
} from './server/firestoreRest.ts';
import {
  getPaymentProvidersStatus,
  initiateModularPayment,
  type PaymentMethodCode,
} from './server/payments.ts';

const firebaseConfig = getFirebaseConfig();
const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);

const BOOTSTRAP_ADMIN_EMAILS = new Set(
  [
    'barakhussan7@gmail.com',
    'nathy202444@gmail.com',
    ...(process.env.ADMIN_BOOTSTRAP_EMAILS || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  ].map((e) => e.toLowerCase())
);

interface AuthenticatedRequest extends Request {
  authUser?: {
    uid: string;
    email?: string;
    emailVerified: boolean;
    idToken: string;
  };
}

async function requireFirebaseAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing Authorization Bearer token' });
    return;
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    res.status(401).json({ error: 'Empty authentication token' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    req.authUser = {
      uid: decoded.uid,
      email: decoded.email,
      emailVerified: Boolean(decoded.email_verified),
      idToken,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired Firebase ID token' });
  }
}

async function isCallerAdmin(req: AuthenticatedRequest): Promise<boolean> {
  const user = req.authUser;
  if (!user) return false;
  if (user.emailVerified && user.email && BOOTSTRAP_ADMIN_EMAILS.has(user.email.toLowerCase())) {
    return true;
  }
  try {
    const adminDoc = await getFirestoreDoc(`admins/${user.uid}`, user.idToken);
    return adminDoc !== null;
  } catch {
    return false;
  }
}

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  const generalApiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please wait a moment.' },
  });

  const strictMutationLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 35,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Rate limit reached for sensitive operation.' },
  });

  app.use('/api', generalApiLimiter);

  if (isSupabaseStorageConfigured()) {
    ensureStorageBuckets().catch((err) => {
      console.warn('Supabase bucket check deferred:', err instanceof Error ? err.message : err);
    });
  }

  // Health & Environment Readiness (no secrets exposed)
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      firebaseProjectId: firebaseConfig.projectId,
      supabaseStorageConfigured: isSupabaseStorageConfigured(),
      missingSupabaseEnvVars: getMissingSupabaseVars(),
      paymentProviders: getPaymentProvidersStatus(),
    });
  });

  // Check current user's server-verified admin capability
  app.get('/api/auth/role-status', requireFirebaseAuth, async (req: AuthenticatedRequest, res) => {
    const admin = await isCallerAdmin(req);
    res.json({
      uid: req.authUser?.uid,
      email: req.authUser?.email,
      emailVerified: req.authUser?.emailVerified,
      isAdmin: admin,
    });
  });

  // --- Supabase Storage Secure Endpoints ---
  app.post(
    '/api/storage/upload',
    strictMutationLimiter,
    requireFirebaseAuth,
    (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
      uploadMiddleware.single('file')(req, res, (err: unknown) => {
        if (!err) {
          next();
          return;
        }
        if (err instanceof multer.MulterError) {
          const msg =
            err.code === 'LIMIT_FILE_SIZE'
              ? 'Image exceeds the maximum 8 MB upload size limit.'
              : `Upload error: ${err.message}`;
          res.status(400).json({ error: msg });
          return;
        }
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Failed to process uploaded file',
        });
      });
    },
    async (req: AuthenticatedRequest, res) => {
      try {
        if (!isSupabaseStorageConfigured()) {
          res.status(503).json({
            error: 'Supabase Storage credentials are not configured on the server.',
            missingEnvVars: getMissingSupabaseVars(),
          });
          return;
        }

        const file = req.file;
        if (!file) {
          res.status(400).json({ error: 'No image file uploaded' });
          return;
        }

        const bucket = req.body.bucket as StorageBucketName;
        const restaurantId = typeof req.body.restaurantId === 'string' ? req.body.restaurantId.trim() : '';
        const previousPath = typeof req.body.previousPath === 'string' ? req.body.previousPath.trim() : undefined;

        if (!Object.values(STORAGE_BUCKETS).includes(bucket)) {
          res.status(400).json({ error: 'Invalid storage bucket' });
          return;
        }

        const user = req.authUser!;
        const callerIsAdmin = await isCallerAdmin(req);
        let folder = user.uid;

        if (
          bucket === STORAGE_BUCKETS.RESTAURANT_LOGOS ||
          bucket === STORAGE_BUCKETS.RESTAURANT_COVERS ||
          bucket === STORAGE_BUCKETS.FOOD_IMAGES
        ) {
          if (!VALID_ID_REGEX.test(restaurantId)) {
            res.status(400).json({ error: 'Valid restaurantId is required for restaurant assets' });
            return;
          }
          const restDoc = await getFirestoreDoc(`restaurants/${restaurantId}`, user.idToken);
          if (!restDoc) {
            res.status(404).json({ error: 'Restaurant not found or inaccessible' });
            return;
          }
          if (restDoc.ownerId !== user.uid && !callerIsAdmin) {
            res.status(403).json({ error: 'Only the restaurant owner can upload assets for this kitchen' });
            return;
          }
          folder = restaurantId;
        } else if (
          bucket === STORAGE_BUCKETS.PROMOTION_IMAGES ||
          bucket === STORAGE_BUCKETS.PLATFORM_ASSETS
        ) {
          if (!callerIsAdmin) {
            res.status(403).json({ error: 'Administrator access required to upload platform or promotion assets' });
            return;
          }
          folder = 'platform';
        } else if (bucket === STORAGE_BUCKETS.CUSTOMER_AVATARS) {
          folder = user.uid;
        }

        const result = await uploadImageObject({
          bucket,
          folder,
          buffer: file.buffer,
          mimeType: file.mimetype,
          previousPath,
        });

        res.json(result);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        res.status(400).json({ error: message });
      }
    }
  );

  app.post(
    '/api/storage/delete',
    strictMutationLimiter,
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res) => {
      try {
        if (!isSupabaseStorageConfigured()) {
          res.status(503).json({ error: 'Supabase Storage is not configured' });
          return;
        }
        const { bucket, path: objectPath, restaurantId } = req.body as {
          bucket?: StorageBucketName;
          path?: string;
          restaurantId?: string;
        };

        if (!bucket || !objectPath || !Object.values(STORAGE_BUCKETS).includes(bucket)) {
          res.status(400).json({ error: 'bucket and path are required' });
          return;
        }

        const user = req.authUser!;
        const callerIsAdmin = await isCallerAdmin(req);

        if (bucket === STORAGE_BUCKETS.CUSTOMER_AVATARS) {
          if (!objectPath.startsWith(`${user.uid}/`) && !callerIsAdmin) {
            res.status(403).json({ error: 'Cannot delete another user avatar' });
            return;
          }
        } else if (
          bucket === STORAGE_BUCKETS.PROMOTION_IMAGES ||
          bucket === STORAGE_BUCKETS.PLATFORM_ASSETS
        ) {
          if (!callerIsAdmin) {
            res.status(403).json({ error: 'Administrator privileges required' });
            return;
          }
        } else {
          if (!restaurantId || !VALID_ID_REGEX.test(restaurantId)) {
            res.status(400).json({ error: 'restaurantId is required' });
            return;
          }
          const restDoc = await getFirestoreDoc(`restaurants/${restaurantId}`, user.idToken);
          if (!restDoc || (restDoc.ownerId !== user.uid && !callerIsAdmin)) {
            res.status(403).json({ error: 'Not authorized to delete assets for this restaurant' });
            return;
          }
          if (!objectPath.startsWith(`${restaurantId}/`) && !callerIsAdmin) {
            res.status(403).json({ error: 'Object does not belong to specified restaurant' });
            return;
          }
        }

        await deleteImageObject(bucket, objectPath);
        res.json({ deleted: true });
      } catch (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Delete failed' });
      }
    }
  );

  app.post(
    '/api/storage/signed-url',
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res) => {
      try {
        if (!isSupabaseStorageConfigured()) {
          res.status(503).json({ error: 'Supabase Storage is not configured' });
          return;
        }
        const { bucket, path: objectPath } = req.body as {
          bucket?: StorageBucketName;
          path?: string;
        };
        if (!bucket || !objectPath || !Object.values(STORAGE_BUCKETS).includes(bucket)) {
          res.status(400).json({ error: 'Valid bucket and path required' });
          return;
        }
        const user = req.authUser!;
        const callerIsAdmin = await isCallerAdmin(req);
        if (bucket === STORAGE_BUCKETS.CUSTOMER_AVATARS && !objectPath.startsWith(`${user.uid}/`) && !callerIsAdmin) {
          res.status(403).json({ error: 'Forbidden' });
          return;
        }
        const signedUrl = await getSignedImageUrl(bucket, objectPath, 3600);
        res.json({ signedUrl });
      } catch (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Could not sign URL' });
      }
    }
  );

  // --- Authoritative Server-Side Order Placement & Financial Calculation ---
  app.post(
    '/api/orders/place',
    strictMutationLimiter,
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res) => {
      try {
        const user = req.authUser!;
        const body = req.body as {
          restaurantId?: string;
          items?: Array<{
            productId?: string;
            quantity?: number;
            selectedAddonIds?: string[];
            specialInstructions?: string;
          }>;
          deliveryAddress?: string;
          customerDetails?: {
            fullName?: string;
            phone?: string;
            locationInstructions?: string;
          };
          paymentMethod?: PaymentMethodCode;
          notes?: string;
        };

        if (!body.restaurantId || !VALID_ID_REGEX.test(body.restaurantId)) {
          res.status(400).json({ error: 'Valid restaurantId is required' });
          return;
        }
        if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30) {
          res.status(400).json({ error: 'Order must contain between 1 and 30 items' });
          return;
        }
        const deliveryAddress = String(body.deliveryAddress || '').trim();
        if (deliveryAddress.length < 3 || deliveryAddress.length > 300) {
          res.status(400).json({ error: 'Valid delivery address is required' });
          return;
        }
        const validMethods: PaymentMethodCode[] = [
          'CASH_ON_DELIVERY',
          'M_PESA',
          'AIRTEL_MONEY',
          'MIXX_BY_YAS',
          'CARD',
        ];
        if (!body.paymentMethod || !validMethods.includes(body.paymentMethod)) {
          res.status(400).json({ error: 'Unsupported payment method' });
          return;
        }

        // 1. Fetch authoritative restaurant record from Firestore
        const restaurant = await getFirestoreDoc(`restaurants/${body.restaurantId}`, user.idToken);
        if (!restaurant) {
          res.status(404).json({ error: 'Restaurant not found' });
          return;
        }
        if (restaurant.approvalStatus !== 'APPROVED') {
          res.status(400).json({ error: 'This restaurant is not currently approved for orders' });
          return;
        }
        if (restaurant.isOpen === false) {
          res.status(400).json({ error: `${restaurant.name} is currently closed` });
          return;
        }

        // 2. Fetch authoritative platform settings fallback for commission
        const platformSettings = await getFirestoreDoc('settings/platform', user.idToken);
        const commissionRate = Number(
          restaurant.commissionRate ?? platformSettings?.defaultCommission ?? 10
        );
        const deliveryFee = Number(restaurant.deliveryFee ?? 0);
        const minimumOrder = Number(restaurant.minimumOrder ?? 0);

        // 3. Validate each product, availability, and calculate trusted TZS totals
        let subtotal = 0;
        const verifiedItems: Array<Record<string, unknown>> = [];

        for (const reqItem of body.items) {
          if (!reqItem.productId || !VALID_ID_REGEX.test(reqItem.productId)) {
            res.status(400).json({ error: 'Invalid product ID in order' });
            return;
          }
          const qty = Math.floor(Number(reqItem.quantity || 0));
          if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
            res.status(400).json({ error: 'Item quantity must be between 1 and 50' });
            return;
          }

          const product = await getFirestoreDoc(`products/${reqItem.productId}`, user.idToken);
          if (!product) {
            res.status(404).json({ error: `Dish ${reqItem.productId} not found` });
            return;
          }
          if (product.restaurantId !== body.restaurantId) {
            res.status(400).json({ error: 'All items in one order must belong to the same restaurant' });
            return;
          }
          if (product.available === false) {
            res.status(400).json({ error: `${product.name} is currently unavailable` });
            return;
          }

          const dbAddons = Array.isArray(product.addOns)
            ? (product.addOns as Array<{ id: string; name: string; price: number }>)
            : [];
          const requestedAddonSet = new Set(Array.isArray(reqItem.selectedAddonIds) ? reqItem.selectedAddonIds : []);
          const matchedAddons = dbAddons.filter((a) => requestedAddonSet.has(a.id));
          const addonsUnitTotal = matchedAddons.reduce((sum, a) => sum + Number(a.price || 0), 0);
          const unitPrice = Number(product.price) + addonsUnitTotal;
          const lineTotal = unitPrice * qty;
          subtotal += lineTotal;

          verifiedItems.push({
            productId: product.id,
            name: String(product.name),
            quantity: qty,
            basePrice: Number(product.price),
            unitPrice,
            lineTotal,
            addons: matchedAddons.map((a) => a.name),
            specialInstructions: String(reqItem.specialInstructions || '').slice(0, 200),
          });
        }

        if (subtotal < minimumOrder) {
          res.status(400).json({
            error: `Minimum order for ${restaurant.name} is TZS ${minimumOrder.toLocaleString()}`,
          });
          return;
        }

        const commission = Math.round((subtotal * commissionRate) / 100);
        const restaurantEarnings = Math.max(0, subtotal - commission);
        const total = subtotal + deliveryFee;

        const orderId = `ord-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
        const paymentId = `pay-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
        const orderNumber = `#MC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

        const prepMins = Number(restaurant.prepMinutes || 25);
        const estDate = new Date(Date.now() + prepMins * 60000);
        const estimatedReadyTime = `${String(estDate.getHours()).padStart(2, '0')}:${String(
          estDate.getMinutes()
        ).padStart(2, '0')}`;

        const providerMeta = getPaymentProvidersStatus().find((p) => p.method === body.paymentMethod);
        if (body.paymentMethod !== 'CASH_ON_DELIVERY' && providerMeta?.mode !== 'LIVE') {
          res.status(400).json({
            error: `${providerMeta?.label || body.paymentMethod} is coming soon. Please select Cash on Delivery for now.`,
          });
          return;
        }

        const paymentInit = await initiateModularPayment({
          method: body.paymentMethod,
          amount: total,
          phone: body.customerDetails?.phone,
          orderNumber,
        });

        const customerDetails = {
          fullName: String(body.customerDetails?.fullName || 'Customer').slice(0, 120),
          phone: String(body.customerDetails?.phone || '').slice(0, 32),
          locationInstructions: String(body.customerDetails?.locationInstructions || '').slice(0, 200),
        };

        // 4. Commit order & payment atomically via Firestore REST using verified user token
        await commitFirestoreWrites(
          [
            {
              docPath: `orders/${orderId}`,
              existsPrecondition: false,
              serverTimestampFields: ['createdAt', 'updatedAt'],
              data: {
                id: orderId,
                orderNumber,
                customerId: user.uid,
                restaurantId: body.restaurantId,
                restaurantOwnerId: String(restaurant.ownerId),
                restaurantName: String(restaurant.name),
                items: verifiedItems,
                subtotal,
                deliveryFee,
                commission,
                restaurantEarnings,
                total,
                customerDetails,
                deliveryAddress,
                paymentMethod: body.paymentMethod,
                paymentStatus: paymentInit.paymentStatus,
                orderStatus: 'PENDING',
                notes: String(body.notes || '').slice(0, 600),
                estimatedReadyTime,
              },
            },
            {
              docPath: `payments/${paymentId}`,
              existsPrecondition: false,
              serverTimestampFields: ['createdAt', 'updatedAt'],
              data: {
                id: paymentId,
                orderId,
                customerId: user.uid,
                restaurantId: body.restaurantId,
                restaurantOwnerId: String(restaurant.ownerId),
                amount: total,
                method: body.paymentMethod,
                transactionReference: paymentInit.transactionReference,
                status: paymentInit.recordStatus,
                mode: paymentInit.mode,
              },
            },
          ],
          user.idToken
        );

        // Clear persistent Firestore cart
        await commitFirestoreDeletes([`carts/${user.uid}`], user.idToken).catch(() => {});

        res.json({
          orderId,
          orderNumber,
          paymentId,
          subtotal,
          deliveryFee,
          commission,
          restaurantEarnings,
          total,
          payment: paymentInit,
        });
      } catch (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Order creation failed' });
      }
    }
  );

  // Explicit Payment Verification Endpoint (never auto-marks online payments without confirmation)
  app.post(
    '/api/payments/verify',
    strictMutationLimiter,
    requireFirebaseAuth,
    async (req: AuthenticatedRequest, res) => {
      try {
        const user = req.authUser!;
        const { paymentId, orderId, transactionReference, outcome } = req.body as {
          paymentId?: string;
          orderId?: string;
          transactionReference?: string;
          outcome?: 'VERIFIED' | 'FAILED';
        };

        if (!paymentId || !VALID_ID_REGEX.test(paymentId) || !orderId || !VALID_ID_REGEX.test(orderId)) {
          res.status(400).json({ error: 'Valid paymentId and orderId are required' });
          return;
        }
        if (!transactionReference || transactionReference.trim().length < 6) {
          res.status(400).json({ error: 'Provider transaction reference (min 6 chars) is required' });
          return;
        }

        const paymentDoc = await getFirestoreDoc(`payments/${paymentId}`, user.idToken);
        const orderDoc = await getFirestoreDoc(`orders/${orderId}`, user.idToken);
        if (!paymentDoc || !orderDoc) {
          res.status(404).json({ error: 'Payment or order record not found' });
          return;
        }
        if (paymentDoc.customerId !== user.uid && !(await isCallerAdmin(req))) {
          res.status(403).json({ error: 'Not authorized to verify this payment' });
          return;
        }
        if (paymentDoc.mode === 'LIVE' && outcome === 'VERIFIED') {
          // Live gateway verification would call provider status API before updating status
          res.status(501).json({
            error: 'Live provider verification webhook must confirm live transactions.',
          });
          return;
        }

        const verified = outcome !== 'FAILED';
        await commitFirestoreWrites(
          [
            {
              docPath: `payments/${paymentId}`,
              updateMaskFields: ['status', 'transactionReference', 'updatedAt'],
              serverTimestampFields: ['updatedAt'],
              data: {
                status: verified ? 'VERIFIED' : 'FAILED',
                transactionReference: transactionReference.trim().slice(0, 120),
              },
            },
            {
              docPath: `orders/${orderId}`,
              updateMaskFields: ['paymentStatus', 'updatedAt'],
              serverTimestampFields: ['updatedAt'],
              data: {
                paymentStatus: verified ? 'PAID' : 'FAILED',
              },
            },
          ],
          user.idToken
        );

        res.json({
          paymentId,
          orderId,
          paymentStatus: verified ? 'PAID' : 'FAILED',
          mode: paymentDoc.mode,
        });
      } catch (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Verification failed' });
      }
    }
  );

  // Ensure unmatched /api/* routes and middleware errors always return JSON, never HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      res.status(400).json({
        error:
          err.code === 'LIMIT_FILE_SIZE'
            ? 'Image exceeds the maximum 8 MB upload size limit.'
            : `Upload error: ${err.message}`,
      });
      return;
    }
    const status =
      typeof (err as { status?: number })?.status === 'number'
        ? (err as { status: number }).status
        : 500;
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    res.status(status).json({ error: message });
  });

  // Vite dev middleware or production static build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Msosi Chap server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Msosi Chap server:', err);
  process.exit(1);
});
