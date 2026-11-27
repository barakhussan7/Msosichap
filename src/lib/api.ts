import type { PaymentMethodCode, ServerHealthStatus } from '../types';

async function parseApiJson<T>(res: Response, fallbackError: string): Promise<T> {
  const text = await res.text();
  const trimmed = text.trim();
  if (
    trimmed.startsWith('<!doctype') ||
    trimmed.startsWith('<!DOCTYPE') ||
    trimmed.startsWith('<html')
  ) {
    throw new Error(`${fallbackError} (server returned HTML HTTP ${res.status})`);
  }
  try {
    return (trimmed ? JSON.parse(trimmed) : {}) as T;
  } catch {
    throw new Error(`${fallbackError} (invalid JSON response HTTP ${res.status})`);
  }
}

export async function fetchServerHealth(): Promise<ServerHealthStatus> {
  const res = await fetch('/api/health');
  if (!res.ok) {
    throw new Error('Failed to load backend readiness status');
  }
  return parseApiJson<ServerHealthStatus>(res, 'Failed to load backend readiness status');
}

export async function checkServerRoleStatus(idToken: string): Promise<{
  uid: string;
  email?: string;
  emailVerified: boolean;
  isAdmin: boolean;
}> {
  const res = await fetch('/api/auth/role-status', {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (!res.ok) {
    throw new Error('Failed to verify role status');
  }
  return parseApiJson(res, 'Failed to verify role status');
}

export async function placeOrderViaServer(
  idToken: string,
  payload: {
    restaurantId: string;
    items: Array<{
      productId: string;
      quantity: number;
      selectedAddonIds: string[];
      specialInstructions?: string;
    }>;
    deliveryAddress: string;
    customerDetails: {
      fullName: string;
      phone: string;
      locationInstructions?: string;
    };
    paymentMethod: PaymentMethodCode;
    notes?: string;
  }
): Promise<{
  orderId: string;
  orderNumber: string;
  paymentId: string;
  subtotal: number;
  deliveryFee: number;
  commission: number;
  restaurantEarnings: number;
  total: number;
  payment: {
    transactionReference: string;
    paymentStatus: string;
    recordStatus: string;
    mode: 'LIVE' | 'SANDBOX';
    instructions: string;
  };
}> {
  const res = await fetch('/api/orders/place', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const json = await parseApiJson<{ error?: string } & Record<string, unknown>>(
    res,
    'Could not submit order'
  );
  if (!res.ok) {
    throw new Error(json.error || 'Could not submit order');
  }
  return json as never;
}

export async function verifyPaymentViaServer(
  idToken: string,
  payload: {
    paymentId: string;
    orderId: string;
    transactionReference: string;
    outcome: 'VERIFIED' | 'FAILED';
  }
): Promise<{
  paymentId: string;
  orderId: string;
  paymentStatus: 'PAID' | 'FAILED';
  mode: 'LIVE' | 'SANDBOX';
}> {
  const res = await fetch('/api/payments/verify', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  const json = await parseApiJson<{ error?: string } & Record<string, unknown>>(
    res,
    'Payment verification failed'
  );
  if (!res.ok) {
    throw new Error(json.error || 'Payment verification failed');
  }
  return json as never;
}
