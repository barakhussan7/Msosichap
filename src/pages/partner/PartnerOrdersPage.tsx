import React, { useState } from 'react';
import { formatTZS } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { Order } from '../../types';
import { PartnerShell } from './PartnerShell';

export const PartnerOrdersPage: React.FC = () => {
  const { activePartnerRestaurant, orders, updateOrderStatus, markCodCollected } = useStore();
  const [tab, setTab] = useState<'active' | 'history'>('active');
  const [rejectTarget, setRejectTarget] = useState<Order | null>(null);
  const [rejectReason, setRejectReason] = useState('Kitchen at full capacity');

  const restOrders = activePartnerRestaurant
    ? orders.filter((o) => o.restaurantId === activePartnerRestaurant.id)
    : [];

  const incoming = restOrders.filter((o) => o.orderStatus === 'PENDING');
  const activeKitchen = restOrders.filter((o) =>
    ['ACCEPTED', 'PREPARING', 'READY'].includes(o.orderStatus)
  );
  const history = restOrders.filter((o) =>
    ['COMPLETED', 'REJECTED', 'CANCELLED'].includes(o.orderStatus)
  );

  return (
    <PartnerShell
      title="Order Management"
      subtitle={`Real-time incoming and active orders for ${activePartnerRestaurant?.name || ''}`}
    >
      {/* Incoming Orders Queue */}
      <section className="flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-sm">
          Incoming Orders Awaiting Acceptance ({incoming.length})
        </h2>

        {incoming.length === 0 ? (
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-lg text-light-on-surface-variant font-body text-body-md">
            No new incoming orders right now. New orders appear instantly via Cloud Firestore listeners.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {incoming.map((order) => (
              <article
                key={order.id}
                className="bg-light-surface-container-lowest rounded-xl border-2 border-light-secondary p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-mono-md text-light-primary">
                      {order.orderNumber}
                    </span>
                    <h3 className="font-headline text-title-lg">
                      {order.customerDetails.fullName}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {order.customerDetails.phone} • {order.deliveryAddress}
                    </p>
                  </div>
                  <span className="font-headline text-title-md text-light-primary tabular-nums">
                    {formatTZS(order.total)}
                  </span>
                </div>

                <ul className="border-t border-b border-light-outline-variant py-2 text-body-sm flex flex-col gap-1">
                  {order.items.map((item, idx) => (
                    <li key={idx}>
                      <strong>{item.quantity}x</strong> {item.name}
                      {item.addons.length > 0 && ` (+ ${item.addons.join(', ')})`}
                    </li>
                  ))}
                </ul>

                {order.notes && (
                  <p className="font-body text-body-sm text-light-primary">Note: {order.notes}</p>
                )}

                <div className="flex items-center gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => void updateOrderStatus(order.id, 'ACCEPTED')}
                    className="flex-1 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-tertiary"
                  >
                    Accept Order
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRejectTarget(order);
                      setRejectReason('Kitchen at full capacity');
                    }}
                    className="px-4 py-2.5 rounded-full bg-light-error-container text-light-on-error-container font-label text-label-md"
                  >
                    Reject
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Active vs History Tabs */}
      <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
        <div className="flex items-center gap-2 border-b border-light-outline-variant pb-3">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`px-4 py-2 rounded-full font-label text-label-md ${
              tab === 'active'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-low text-light-on-surface-variant'
            }`}
          >
            In Kitchen ({activeKitchen.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`px-4 py-2 rounded-full font-label text-label-md ${
              tab === 'history'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-low text-light-on-surface-variant'
            }`}
          >
            Order History ({history.length})
          </button>
        </div>

        {(tab === 'active' ? activeKitchen : history).length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-4">
            No orders in this list yet.
          </p>
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            {(tab === 'active' ? activeKitchen : history).map((order) => (
              <div
                key={order.id}
                className="p-gutter-md rounded-lg border border-light-outline-variant flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-mono-md text-light-primary">
                      {order.orderNumber}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                      {order.orderStatus}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-light-surface-container font-label text-label-sm">
                      {order.paymentMethod.replace(/_/g, ' ')} • {order.paymentStatus}
                    </span>
                  </div>
                  <span className="font-title text-title-md">
                    {order.customerDetails.fullName} • {order.deliveryAddress}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')} — Net Earnings{' '}
                    {formatTZS(order.restaurantEarnings)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {order.orderStatus === 'ACCEPTED' && (
                    <button
                      type="button"
                      onClick={() => void updateOrderStatus(order.id, 'PREPARING')}
                      className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
                    >
                      Start Preparing
                    </button>
                  )}
                  {order.orderStatus === 'PREPARING' && (
                    <button
                      type="button"
                      onClick={() => void updateOrderStatus(order.id, 'READY')}
                      className="px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
                    >
                      Mark Ready
                    </button>
                  )}
                  {order.orderStatus === 'READY' && (
                    <button
                      type="button"
                      onClick={() => void updateOrderStatus(order.id, 'COMPLETED')}
                      className="px-4 py-2 rounded-full bg-light-success text-white font-label text-label-md"
                    >
                      Mark Completed
                    </button>
                  )}
                  {order.paymentMethod === 'CASH_ON_DELIVERY' &&
                    order.paymentStatus !== 'PAID' &&
                    order.orderStatus !== 'REJECTED' &&
                    order.orderStatus !== 'CANCELLED' && (
                      <button
                        type="button"
                        onClick={() => void markCodCollected(order.id)}
                        className="px-3.5 py-2 rounded-full bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm"
                      >
                        Mark COD Collected
                      </button>
                    )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-dark-charcoal/50 flex items-center justify-center p-4">
          <div className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl max-w-md w-full flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-sm">
              Reject Order {rejectTarget.orderNumber}?
            </h2>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md">Reason sent to customer</span>
              <input
                type="text"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 font-body text-body-md"
              />
            </label>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  void updateOrderStatus(rejectTarget.id, 'REJECTED', rejectReason);
                  setRejectTarget(null);
                }}
                className="px-4 py-2 rounded-full bg-light-error text-white font-label text-label-md"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </PartnerShell>
  );
};
