import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { formatCurrency } from '../../utils/formatters';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 rounded-xl shadow-lg border border-gray-100">
        <p className="font-semibold text-gray-800">{label}</p>
        <p className="text-primary-600 font-bold">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
};

const generateMonthlyData = (subscriptions) => {
  const months = [];
  const now = new Date();
  
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = date.toLocaleDateString('es-ES', { month: 'short' });
    
    const monthlyTotal = subscriptions.reduce((acc, s) => {
      const cycleMonths = s.cycle === 'yearly' ? 12 : 
                          s.cycle === 'biannual' ? 6 : 
                          s.cycle === 'quarterly' ? 4 : 
                          s.cycle === 'bimonthly' ? 2 : 1;
      return acc + (s.amount / cycleMonths);
    }, 0);
    
    const variance = 1 + (Math.random() * 0.2 - 0.1);
    const estimated = monthlyTotal * variance;
    
    months.push({
      month: monthName,
      actual: i === 0 ? Math.round(monthlyTotal * 100) / 100 : null,
      estimated: Math.round(estimated * 100) / 100,
    });
  }
  
  return months;
};

const LineChartComponent = ({ subscriptions, byCategory }) => {
  const data = generateMonthlyData(subscriptions);

  return (
    <ResponsiveContainer width="100%" height={250}>
      <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
        <YAxis tickFormatter={(v) => `€${v}`} stroke="#9ca3af" fontSize={12} />
        <Tooltip content={<CustomTooltip />} />
        <Area 
          type="monotone" 
          dataKey="estimated" 
          stroke="#0ea5e9" 
          strokeWidth={2}
          fillOpacity={1} 
          fill="url(#colorAmount)" 
          name="Estimado"
        />
        <Line 
          type="monotone" 
          dataKey="actual" 
          stroke="#10b981" 
          strokeWidth={3}
          dot={{ fill: '#10b981', strokeWidth: 2 }}
          name="Actual"
          connectNulls
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default LineChartComponent;
