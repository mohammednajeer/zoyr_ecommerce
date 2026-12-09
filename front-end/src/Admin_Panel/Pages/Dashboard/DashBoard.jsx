import React, { useEffect, useRef, useState } from 'react';
import './DashBoard.css';
import SideBar from '../../Sidebar/SideBar';
import Chart from 'chart.js/auto';
import { getAdminDashboard } from '../../../AdminAPI/adminApi';

/* ── Awesomic Editorial Zinc Palette ── */
const OBSIDIAN = '#09090b';
const IRON = '#3f3f46';
const FOG = '#71717a';
const MIST = '#d4d4d8';
const EMBER = '#ff5a00';
const SNOW = '#ffffff';

Chart.defaults.color = FOG;
Chart.defaults.borderColor = '#ececee';
Chart.defaults.font.family = "'Cosmica', 'DM Sans', sans-serif";
Chart.defaults.font.size = 12;

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const S_MAP = {
  pending: 's-pending',
  confirmed: 's-confirmed',
  delivered: 's-delivered',
  cancelled: 's-cancelled',
  paid: 's-confirmed',
};

const KPI_ICONS = {
  users: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  orders: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M9 12h6M9 16h4" />
    </svg>
  ),
  vehicles: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M14 16H9m10 0h3v-3.15a1 1 0 00-.84-.99L16 11l-2.7-3.6a1 1 0 00-.8-.4H5.24a2 2 0 00-1.8 1.1l-.8 1.63A6 6 0 002 12.42V16h2" />
      <circle cx="6.5" cy="16.5" r="2.5" />
      <circle cx="16.5" cy="16.5" r="2.5" />
    </svg>
  ),
  revenue: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
    </svg>
  ),
};

export default function DashBoard() {
  const donutRef = useRef(null);
  const lineRef = useRef(null);
  const barRef = useRef(null);
  const polarRef = useRef(null);

  const [users, setUsers] = useState(0);
  const [products, setProducts] = useState(0);
  const [orders, setOrders] = useState([]);
  const [revenue, setRevenue] = useState(0);
  const [monthlyRevenue, setMonthlyRevenue] = useState(new Array(12).fill(0));
  const [monthlyOrders, setMonthlyOrders] = useState(new Array(12).fill(0));
  const [statusCounts, setStatusCounts] = useState({});

  useEffect(() => {
    async function load() {
      try {
        const res = await getAdminDashboard();
        setUsers(res.data.users);
        setProducts(res.data.products);
        setOrders(res.data.recent_orders);
        setRevenue(res.data.revenue);
        setMonthlyRevenue(res.data.monthly_revenue);
        setMonthlyOrders(res.data.monthly_orders);
        setStatusCounts(res.data.status_counts);
      } catch (err) { console.error(err); }
    }
    load();
  }, []);

  function mkGrad(ctx) {
    const gr = ctx.createLinearGradient(0, 0, 0, 240);
    gr.addColorStop(0, 'rgba(9, 9, 11, 0.1)');
    gr.addColorStop(1, 'rgba(9, 9, 11, 0)');
    return gr;
  }

  /* 1. Donut */
  useEffect(() => {
    if (!users && !products && !orders.length) return;
    const c = donutRef.current;
    if (!c) return;
    if (c._ch) c._ch.destroy();
    c._ch = new Chart(c.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: ['Users', 'Vehicles', 'Orders'],
        datasets: [{
          data: [users || 1, products || 1, orders.length || 1],
          backgroundColor: [OBSIDIAN, IRON, EMBER],
          borderColor: [SNOW, SNOW, SNOW],
          borderWidth: 3,
          hoverOffset: 6,
        }],
      },
      options: {
        cutout: '72%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { padding: 16, boxWidth: 8, usePointStyle: true, pointStyle: 'circle' },
          },
        },
        animation: { animateRotate: true, duration: 800 },
      },
    });
  }, [users, products, orders]);

  /* 2. Line — revenue */
  useEffect(() => {
    const c = lineRef.current;
    if (!c) return;
    if (c._ch) c._ch.destroy();
    const ctx = c.getContext('2d');
    c._ch = new Chart(ctx, {
      type: 'line',
      data: {
        labels: MONTHS,
        datasets: [{
          label: 'Revenue',
          data: monthlyRevenue,
          borderColor: OBSIDIAN,
          backgroundColor: mkGrad(ctx),
          fill: true,
          tension: 0.4,
          pointBackgroundColor: OBSIDIAN,
          pointBorderColor: SNOW,
          pointBorderWidth: 2,
          pointRadius: 3,
          pointHoverRadius: 5,
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { color: '#ececee' }, ticks: { font: { size: 11 }, color: FOG } },
          y: {
            grid: { color: '#ececee' },
            ticks: { font: { size: 11 }, color: FOG, callback: v => '$' + (v / 1000).toFixed(0) + 'k' },
          },
        },
        animation: { duration: 900 },
      },
    });
  }, [monthlyRevenue]);

  /* 3. Bar — orders */
  useEffect(() => {
    const c = barRef.current;
    if (!c) return;
    if (c._ch) c._ch.destroy();
    c._ch = new Chart(c.getContext('2d'), {
      type: 'bar',
      data: {
        labels: MONTHS,
        datasets: [{
          label: 'Orders',
          data: monthlyOrders,
          backgroundColor: monthlyOrders.map((_, i) =>
            i === monthlyOrders.length - 1 ? EMBER : MIST),
          borderColor: 'transparent',
          borderRadius: 6,
          borderSkipped: false,
          hoverBackgroundColor: OBSIDIAN,
        }],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 11 }, color: FOG } },
          y: {
            grid: { color: '#ececee' },
            ticks: { font: { size: 11 }, color: FOG, stepSize: 3 },
          },
        },
        animation: { duration: 900 },
      },
    });
  }, [monthlyOrders]);

  /* 4. Polar — order status */
  useEffect(() => {
    const c = polarRef.current;
    if (!c || !Object.keys(statusCounts).length) return;
    if (c._ch) c._ch.destroy();
    const labels = Object.keys(statusCounts);
    const vals = Object.values(statusCounts);
    const cols = [OBSIDIAN, IRON, FOG, EMBER];
    c._ch = new Chart(c.getContext('2d'), {
      type: 'polarArea',
      data: {
        labels,
        datasets: [{
          data: vals,
          backgroundColor: cols.slice(0, labels.length),
          borderColor: SNOW,
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { padding: 14, boxWidth: 8, usePointStyle: true, pointStyle: 'circle' },
          },
        },
        scales: {
          r: { grid: { color: '#ececee' }, ticks: { display: false } },
        },
        animation: { duration: 800 },
      },
    });
  }, [statusCounts]);

  const totalItems = users + products + orders.length;

  return (
    <div className="d-cont">
      <SideBar />
      <div className="dashboar-body">
        <div className="db-page-header">
          <div className="db-title-group">
            <span className="db-eyebrow">Admin Panel</span>
            <h1 className="db-main-title">Dashboard</h1>
          </div>
          <span className="db-date">
            {new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
          </span>
        </div>

        {/* KPI cards */}
        <div className="kpi-cards">
          {[
            { iconKey: 'users', label: 'Total Users', value: users, sub: 'Registered accounts' },
            { iconKey: 'orders', label: 'Total Orders', value: orders.length, sub: 'All time' },
            { iconKey: 'vehicles', label: 'Total Vehicles', value: products, sub: 'In inventory' },
            { iconKey: 'revenue', label: 'Total Revenue', value: `$${Number(revenue).toLocaleString()}`, sub: 'Gross earnings' },
          ].map(({ iconKey, label, value, sub }) => (
            <div className="kpi-card" key={label}>
              <div className="kpi-icon">{KPI_ICONS[iconKey]}</div>
              <div className="kpi-label">{label}</div>
              <div className="kpi-value">{value}</div>
              <div className="kpi-sub">{sub}</div>
            </div>
          ))}
        </div>

        {/* Top charts */}
        <div className="charts-top">
          <div className="chart-card">
            <div className="chart-head">
              <div className="chart-title-wrap">
                <span className="chart-eyebrow">Financial</span>
                <span className="chart-title">Revenue Trend</span>
              </div>
              <span className="chart-tag">2026</span>
            </div>
            <div className="chart-wrap" style={{ height: 228 }}>
              <canvas ref={lineRef} />
            </div>
          </div>
          <div className="chart-card">
            <div className="chart-head">
              <div className="chart-title-wrap">
                <span className="chart-eyebrow">Activity</span>
                <span className="chart-title">Monthly Orders</span>
              </div>
              <span className="chart-tag">2026</span>
            </div>
            <div className="chart-wrap" style={{ height: 228 }}>
              <canvas ref={barRef} />
            </div>
          </div>
        </div>

        {/* Bottom charts */}
        <div className="charts-bottom">
          <div className="chart-card">
            <div className="chart-head">
              <div className="chart-title-wrap">
                <span className="chart-eyebrow">Breakdown</span>
                <span className="chart-title">Order Status</span>
              </div>
            </div>
            <div className="chart-wrap" style={{ height: 268 }}>
              <canvas ref={polarRef} />
            </div>
          </div>
          <div className="chart-card">
            <div className="chart-head">
              <div className="chart-title-wrap">
                <span className="chart-eyebrow">Platform</span>
                <span className="chart-title">Overview</span>
              </div>
            </div>
            <div className="chart-wrap" style={{ height: 268, position: 'relative' }}>
              <canvas ref={donutRef} />
              <div className="donut-center">
                <div className="donut-val">{totalItems}</div>
                <div className="donut-lbl">Total</div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent orders */}
        <div className="section-head">
          <span className="section-eyebrow">Recent Orders</span>
        </div>

        <div className="table-wrap">
          <table className="recent-orders">
            <thead>
              <tr>
                <th>Order ID</th><th>User</th><th>Product</th>
                <th>Price</th><th>Status</th><th>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id}>
                  <td className="td-id">#{order.id}</td>
                  <td className="td-user">{order.user}</td>
                  <td>{order.product}</td>
                  <td className="td-price">${order.price}</td>
                  <td>
                    <span className={`status-pill ${S_MAP[order.status] || 's-pending'}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>{new Date(order.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
