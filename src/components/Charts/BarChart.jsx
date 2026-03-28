import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CATEGORIES } from '../../models/subscription';
import { formatCurrency } from '../../utils/formatters';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-800 p-3 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
        <p className="font-semibold text-gray-800 dark:text-white">{label}</p>
        <p className="text-primary-600 dark:text-primary-400 font-bold">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

const BarChartComponent = ({ data }) => {
  const chartData = Object.entries(data).map(([category, amount]) => {
    const catInfo = CATEGORIES.find(c => c.value === category);
    return {
      name: catInfo?.label || category,
      amount: Math.round(amount * 100) / 100,
      fill: catInfo?.color || '#6b7280',
    };
  }).sort((a, b) => b.amount - a.amount);

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-400 dark:text-gray-500">
        No hay datos para mostrar
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis type="number" tickFormatter={(v) => `€${v}`} stroke="#9ca3af" fontSize={12} />
        <YAxis type="category" dataKey="name" width={100} stroke="#9ca3af" fontSize={12} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="amount" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default BarChartComponent;
