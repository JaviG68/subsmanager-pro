import { DollarSign, CreditCard, Bell, TrendingUp } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const MetricCard = ({ title, value, subtitle, icon: Icon, color, trend }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  return (
    <div className="card group hover:scale-[1.02] transition-transform p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide">{title}</p>
          <p className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mt-1 sm:mt-2 truncate">{value}</p>
          {subtitle && <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">{subtitle}</p>}
          {trend && (
            <p className={`text-xs sm:text-sm font-medium mt-1 sm:mt-2 ${trend > 0 ? 'text-green-500' : 'text-red-500'}`}>
              {trend > 0 ? '+' : ''}{trend}% vs mes anterior
            </p>
          )}
        </div>
        <div className={`p-2 sm:p-3 rounded-xl flex-shrink-0 ${colorClasses[color] || colorClasses.blue}`}>
          <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
      </div>
    </div>
  );
};

const MetricsCards = ({ metrics }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <MetricCard
        title="Gasto Mensual"
        value={formatCurrency(metrics.monthly)}
        subtitle="Total estimado"
        icon={DollarSign}
        color="blue"
      />
      <MetricCard
        title="Gasto Anual"
        value={formatCurrency(metrics.yearly)}
        subtitle="Proyectado"
        icon={TrendingUp}
        color="green"
      />
      <MetricCard
        title="Suscripciones"
        value={metrics.count}
        subtitle="Activas"
        icon={CreditCard}
        color="purple"
      />
      <MetricCard
        title="Próximos Pagos"
        value={metrics.upcomingCount}
        subtitle="En 7 días"
        icon={Bell}
        color="orange"
      />
    </div>
  );
};

export default MetricsCards;
