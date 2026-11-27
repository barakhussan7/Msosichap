import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatTZS } from '../../data/seedData';
import { useStore } from '../../context/StoreContext';
import { SafeImage } from '../../components/SafeImage';
import { PartnerShell } from './PartnerShell';

export const PartnerDashboardPage: React.FC = () => {
  const { activePartnerRestaurant, toggleRestaurantOpen, orders, products, navigate } = useStore();

  const restOrders = useMemo(
    () =>
      activePartnerRestaurant
        ? orders.filter((o) => o.restaurantId === activePartnerRestaurant.id)
        : [],
    [orders, activePartnerRestaurant]
  );

  const pendingOrders = restOrders.filter((o) =>
    ['PENDING', 'ACCEPTED', 'PREPARING', 'READY'].includes(o.orderStatus)
  );
  const awaitingAccept = restOrders.filter((o) => o.orderStatus === 'PENDING').length;
  const completedCount = restOrders.filter((o) => o.orderStatus === 'COMPLETED').length;

  const validOrders = restOrders.filter(
    (o) => o.orderStatus !== 'REJECTED' && o.orderStatus !== 'CANCELLED'
  );
  const grossRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
  const netEarnings = validOrders.reduce((sum, o) => sum + o.restaurantEarnings, 0);

  // Real Recharts 7-day order revenue aggregation from Firestore orders
  const chartData = useMemo(() => {
    const days: Array<{ key: string; label: string; earnings: number; orders: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      days.push({ key, label, earnings: 0, orders: 0 });
    }
    for (const o of validOrders) {
      const dayKey = (o.createdAt || '').slice(0, 10);
      const bucket = days.find((d) => d.key === dayKey);
      if (bucket) {
        bucket.earnings += o.restaurantEarnings;
        bucket.orders += 1;
      }
    }
    return days;
  }, [validOrders]);

  const topDishes = activePartnerRestaurant
    ? products
        .filter((d) => d.restaurantId === activePartnerRestaurant.id)
        .sort((a, b) => b.weeklyOrders - a.weeklyOrders)
        .slice(0, 4)
    : [];

  return (
    <PartnerShell
      title="Kitchen Dashboard"
      subtitle={activePartnerRestaurant ? `${activePartnerRestaurant.name} • Live Firestore Analytics` : ''}
      headerRight={
        activePartnerRestaurant && (
          <div
            className={`inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-full border ${
              activePartnerRestaurant.isOpen
                ? 'bg-light-success-container border-light-success/30'
                : 'bg-light-error-container border-light-error/30'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                activePartnerRestaurant.isOpen ? 'bg-light-success' : 'bg-light-error'
              }`}
            />
            <span className="font-label text-label-md whitespace-nowrap">
              {activePartnerRestaurant.isOpen ? 'Store Open' : 'Store Closed'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={activePartnerRestaurant.isOpen}
              onClick={() =>
                void toggleRestaurantOpen(activePartnerRestaurant.id, activePartnerRestaurant.isOpen)
              }
              className={`w-10 h-5 rounded-full p-0.5 flex transition-colors ${
                activePartnerRestaurant.isOpen
                  ? 'bg-light-success justify-end'
                  : 'bg-light-outline justify-start'
              }`}
            >
              <span className="w-4 h-4 rounded-full bg-white" />
            </button>
          </div>
        )
      }
    >
      {/* Live KPI Cards (computed strictly from Firestore data) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md">
        <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Total Orders
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {restOrders.length}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">All Firestore records</span>
        </article>

        <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Active Queue
          </span>
          <span className="font-headline text-headline-lg text-light-warning tabular-nums">
            {pendingOrders.length}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            {awaitingAccept} awaiting accept
          </span>
        </article>

        <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant">Completed</span>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            {completedCount}
          </span>
          <span className="font-body text-body-sm text-light-success">Fulfilled orders</span>
        </article>

        <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Gross Order Volume
          </span>
          <span className="font-headline text-headline-sm text-light-on-surface tabular-nums">
            {formatTZS(grossRevenue)}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">Includes delivery</span>
        </article>

        <article className="bg-light-surface-container-lowest rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Net Restaurant Earnings
          </span>
          <span className="font-headline text-headline-sm text-light-primary tabular-nums">
            {formatTZS(netEarnings)}
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            After {activePartnerRestaurant?.commissionRate ?? 10}% commission
          </span>
        </article>
      </section>

      {/* Recharts Weekly Revenue + Menu Highlights */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <div className="lg:col-span-7 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                7-Day Net Earnings (TZS)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Live aggregation from restaurant orders
              </p>
            </div>
            <span className="font-title text-title-md text-light-primary tabular-nums">
              {formatTZS(netEarnings)}
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DDE3DE" />
                <XAxis dataKey="label" tick={{ fill: '#525B56', fontSize: 12 }} />
                <YAxis tick={{ fill: '#525B56', fontSize: 12 }} />
                <Tooltip
                  formatter={(value: unknown) => [formatTZS(Number(value || 0)), 'Net Earnings']}
                />
                <Bar dataKey="earnings" fill="#145C42" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm">Kitchen Menu Highlights</h2>
          {topDishes.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant">
              Add dishes in Menu Management to view your kitchen items here.
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {topDishes.map((dish) => (
                <div key={dish.id} className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <SafeImage
                      src={dish.image}
                      alt={dish.name}
                      className="w-12 h-12 rounded-md object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="font-title text-title-sm block truncate">{dish.name}</span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {dish.available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                  <span className="font-label text-label-md text-light-primary tabular-nums shrink-0">
                    {formatTZS(dish.price)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recent Orders */}
      <section className="bg-light-surface-container-lowest rounded-xl border border-light-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-sm">Recent Orders</h2>
          <button
            type="button"
            onClick={() => navigate({ view: 'partner-orders' })}
            className="font-label text-label-lg text-light-primary hover:underline"
          >
            Manage orders
          </button>
        </div>

        {restOrders.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant py-4">
            No orders placed at {activePartnerRestaurant?.name} yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant font-label text-label-md text-light-on-surface-variant">
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Earnings</th>
                  <th className="py-3 pl-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                {restOrders.slice(0, 6).map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => navigate({ view: 'partner-orders' })}
                    className="hover:bg-light-surface-container-low/60 cursor-pointer"
                  >
                    <td className="py-3 pr-4 font-mono text-mono-md">{o.orderNumber}</td>
                    <td className="py-3 px-4">{o.customerDetails.fullName}</td>
                    <td className="py-3 px-4 text-light-on-surface-variant">
                      {o.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                    </td>
                    <td className="py-3 px-4 font-medium tabular-nums">
                      {formatTZS(o.restaurantEarnings)}
                    </td>
                    <td className="py-3 pl-4 font-label text-label-sm">{o.orderStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PartnerShell>
  );
};
