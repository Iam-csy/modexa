import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatPrice } from '../utils/format';

const COLORS = { input: '#0E7C86', output: '#1B1F27', grid: '#E3E6EB', text: '#667085' };
const ROW_HEIGHT = 46;

// Horizontal bars: one row per model, input and output price side by side
export default function PriceChart({ data }) {
  const chartData = data.map((item) => ({
    name: item.name,
    Input: item.inputPrice,
    Output: item.outputPrice,
  }));

  return (
    <div
      role="img"
      aria-label="Bar chart comparing input and output price per million tokens for every model"
      style={{ height: Math.max(260, chartData.length * ROW_HEIGHT + 50) }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid horizontal={false} stroke={COLORS.grid} />
          <XAxis type="number" tickFormatter={(value) => `₹${value}`} stroke={COLORS.text} fontSize={12} />
          <YAxis type="category" dataKey="name" width={128} stroke={COLORS.text} fontSize={12} tickLine={false} />
          <Tooltip formatter={(value) => formatPrice(value)} cursor={{ fill: '#F7F8FA' }} />
          <Legend />
          <Bar dataKey="Input" fill={COLORS.input} barSize={10} radius={[0, 3, 3, 0]} />
          <Bar dataKey="Output" fill={COLORS.output} barSize={10} radius={[0, 3, 3, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
