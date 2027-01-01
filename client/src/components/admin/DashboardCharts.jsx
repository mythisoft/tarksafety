import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const GREEN = '#087a52';
const MINT = '#68d4aa';
const DARK = '#08251d';
const PALE = '#cfe5db';
const AMBER = '#c27803';
const SLATE = '#6b7f77';

const STATUS_COLORS = {
  new: GREEN,
  read: SLATE,
  archived: AMBER,
};

function weekLabel(date) {
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export function buildEnquiryTrend(messages) {
  const weeks = [];
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  for (let i = 7; i >= 0; i -= 1) {
    const end = new Date(today);
    end.setDate(today.getDate() - i * 7);
    const start = new Date(end);
    start.setDate(end.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    weeks.push({
      start,
      end,
      label: weekLabel(start),
      enquiries: 0,
    });
  }

  messages.forEach((msg) => {
    const when = msg.createdAt ? new Date(msg.createdAt) : null;
    if (!when || Number.isNaN(when.getTime())) return;
    const week = weeks.find((item) => when >= item.start && when <= item.end);
    if (week) week.enquiries += 1;
  });

  return weeks.map(({ label, enquiries }) => ({ label, enquiries }));
}

export function buildCategoryBars(products) {
  const counts = {};
  products.forEach((product) => {
    const name = product.category?.name || 'Uncategorised';
    counts[name] = (counts[name] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
}

export function buildInboxMix(messages) {
  const counts = { new: 0, read: 0, archived: 0 };
  messages.forEach((msg) => {
    const status = msg.status || 'new';
    if (counts[status] === undefined) counts.new += 1;
    else counts[status] += 1;
  });
  return Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .filter((item) => item.value > 0);
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="dash-tooltip">
      {label ? <strong>{label}</strong> : null}
      {payload.map((entry) => (
        <span key={entry.name}>
          {entry.name}: {entry.value}
        </span>
      ))}
    </div>
  );
}

export default function DashboardCharts({ products, messages, loading }) {
  const trend = buildEnquiryTrend(messages);
  const categories = buildCategoryBars(products);
  const inbox = buildInboxMix(messages);
  const trendTotal = trend.reduce((sum, item) => sum + item.enquiries, 0);
  const maxCategory = categories[0]?.count || 0;

  if (loading) {
    return (
      <div className="dash-chart-grid">
        <div className="admin-panel dash-panel dash-chart-panel">
          <div className="loading">
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dash-chart-grid">
      <section className="admin-panel dash-panel dash-chart-panel">
        <div className="dash-panel-head">
          <div>
            <h2>Enquiries over time</h2>
            <p>Contact form volume for the last eight weeks.</p>
          </div>
          <span className="admin-badge yes">{trendTotal} total</span>
        </div>
        <div className="dash-chart">
          {trendTotal === 0 ? (
            <div className="dash-empty">No enquiries in this period yet.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="enquiryFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={GREEN} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={GREEN} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={PALE} vertical={false} />
                <XAxis dataKey="label" tick={{ fill: SLATE, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: SLATE, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="enquiries"
                  name="Enquiries"
                  stroke={GREEN}
                  strokeWidth={2.5}
                  fill="url(#enquiryFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="admin-panel dash-panel dash-chart-panel">
        <div className="dash-panel-head">
          <div>
            <h2>Products by category</h2>
            <p>Where the catalogue is concentrated.</p>
          </div>
        </div>
        <div className="dash-chart">
          {categories.length === 0 ? (
            <div className="dash-empty">Add products to see category coverage.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categories} layout="vertical" margin={{ top: 4, right: 12, left: 8, bottom: 0 }}>
                <CartesianGrid stroke={PALE} horizontal={false} />
                <XAxis type="number" allowDecimals={false} hide domain={[0, Math.max(maxCategory, 1)]} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={108}
                  tick={{ fill: DARK, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name="Products" fill={GREEN} barSize={14} radius={0} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="admin-panel dash-panel dash-chart-panel">
        <div className="dash-panel-head">
          <div>
            <h2>Inbox mix</h2>
            <p>New, read and archived messages.</p>
          </div>
        </div>
        <div className="dash-chart dash-chart-donut">
          {inbox.length === 0 ? (
            <div className="dash-empty">No messages to chart yet.</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={inbox}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={2}
                    stroke="#fff"
                    strokeWidth={2}
                  >
                    {inbox.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || MINT} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="dash-legend">
                {inbox.map((entry) => (
                  <li key={entry.name}>
                    <i style={{ background: STATUS_COLORS[entry.name] || MINT }} />
                    <span>{entry.name}</span>
                    <strong>{entry.value}</strong>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
