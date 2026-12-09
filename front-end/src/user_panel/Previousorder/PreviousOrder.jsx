import React, { useEffect, useState } from 'react';
import './PreviousOrder.css';
import api from "../../api/api";
import { useNavigate } from 'react-router-dom';

/* ── Payment status config ── */
const STATUS_CONFIG = {
  pending:   { label: 'Pending',   color: '#3f3f46', bg: '#f4f4f5', border: '#ececee' },
  confirmed: { label: 'Confirmed', color: '#ffffff', bg: '#3f3f46', border: '#3f3f46' },
  delivered: { label: 'Delivered', color: '#ffffff', bg: '#09090b', border: '#09090b' },
  cancelled: { label: 'Cancelled', color: '#ffffff', bg: '#ff5a00', border: '#ff5a00' },
  paid:      { label: 'Paid',      color: '#ffffff', bg: '#09090b', border: '#09090b' },
};

/* ── Order/fulfillment status config ── */
const ORDER_STATUS_CONFIG = {
  progress:    { label: 'In Progress', color: '#18181b', bg: '#ffffff', border: '#ececee' },
  delayed:     { label: 'Delayed',     color: '#ffffff', bg: '#ff5a00', border: '#ff5a00' },
  cancelled:   { label: 'Cancelled',   color: '#ffffff', bg: '#27272a', border: '#27272a' },
  handed_over: { label: 'Handed Over', color: '#ffffff', bg: '#09090b', border: '#09090b' },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status?.toLowerCase()] || STATUS_CONFIG.pending;
  return (
    <span className="po-status-badge" style={{ color: cfg.color, background: cfg.bg, borderColor: cfg.border }}>
      <span className="po-status-dot" style={{ background: cfg.color }} />
      {cfg.label}
    </span>
  );
}

function OrderStatusBadge({ status }) {
  const cfg = ORDER_STATUS_CONFIG[status?.toLowerCase()] || ORDER_STATUS_CONFIG.progress;
  return (
    <span className="po-order-status-badge" style={{ color: cfg.color, background: cfg.bg, borderColor: cfg.border }}>
      <span className="po-order-status-icon">◈</span>
      {cfg.label}
    </span>
  );
}

function PreviousOrder() {
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate              = useNavigate();

  useEffect(() => {
    async function confirm() {
      try { await api.post("payments/confirm-payment/"); } catch {}
    }
    confirm();
  }, []);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await api.get("products/my-orders/");
        setOrders(res.data);
      } catch (err) {
        console.error("Failed to load orders", err);
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  if (loading) return (
    <div className="po-loading">
      <span className="po-dot" /><span className="po-dot" /><span className="po-dot" />
    </div>
  );

  if (orders.length === 0) return (
    <div className="po-empty">
      <div className="po-empty-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
          <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <path d="M9 12h6M9 16h4" />
        </svg>
      </div>
      <p className="po-empty-title">No orders yet</p>
      <p className="po-empty-sub">Your vehicle reservations will appear here</p>
    </div>
  );

  return (
    <div className="po-list">
      {orders.map((order, i) => {
        const date = new Date(order.created_at).toLocaleDateString("en-IN", {
          day: "numeric", month: "long", year: "numeric"
        });

        return (
          <div
            className="po-card"
            key={order.id}
            style={{ animationDelay: `${i * 0.07}s` }}
            onClick={() => navigate(`/order-detail/${order.id}`)}
          >
            <div className="po-card-accent" />

            {/* Top row */}
            <div className="po-card-top">
              <div className="po-order-meta">
                <span className="po-order-id">Order #{i + 1}</span>
                <span className="po-order-date">{date}</span>
              </div>
              <div className="po-badges-row">
                <StatusBadge status={order.status} />
                <OrderStatusBadge status={order.order_status || 'progress'} />
              </div>
            </div>

            {/* Body */}
            <div className="po-card-body">
              <div className="po-img-wrap">
                <img
                  src={order.product.image?.url || order.product.image}
                  alt={order.product.model}
                  className="po-img"
                />
                <div className="po-img-overlay" />
              </div>

              <div className="po-details">
                <div className="po-vehicle-brand">{order.product.brand}</div>
                <div className="po-vehicle-model">{order.product.model}</div>

                <div className="po-specs">
                  <div className="po-spec">
                    <span className="po-spec-label">Year</span>
                    <span className="po-spec-value">{order.product.year}</span>
                  </div>
                  <div className="po-spec-divider" />
                  <div className="po-spec">
                    <span className="po-spec-label">Fuel</span>
                    <span className="po-spec-value">{order.product.fuel}</span>
                  </div>
                  <div className="po-spec-divider" />
                  <div className="po-spec">
                    <span className="po-spec-label">KMs</span>
                    <span className="po-spec-value">{order.product.kmCover?.toLocaleString()}</span>
                  </div>
                </div>

                <div className="po-bottom-row">
                  <div className="po-price-row">
                    <span className="po-price-label">Total</span>
                    <span className="po-price">${Number(order.product.price).toLocaleString()}</span>
                  </div>
                  <span className="po-view-detail">View Details →</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default PreviousOrder;