import { Bell, AlertTriangle } from 'lucide-react';
import { getDaysUntilText } from '../../utils/formatters';

const AlertCard = ({ subscription }) => {
  const days = Math.ceil((new Date(subscription.nextDate) - new Date()) / (1000 * 60 * 60 * 24));
  const isUrgent = days <= 1;
  const isWarning = days <= 3;

  const bgClass = isUrgent 
    ? 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800' 
    : isWarning 
    ? 'bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800' 
    : 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800';

  const iconClass = isUrgent 
    ? 'bg-red-100 dark:bg-red-800 text-red-600 dark:text-red-400' 
    : isWarning 
    ? 'bg-orange-100 dark:bg-orange-800 text-orange-600 dark:text-orange-400' 
    : 'bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-400';

  return (
    <div className={`flex items-center gap-4 p-4 rounded-xl border ${bgClass}`}>
      <div className={`p-2 rounded-lg ${iconClass}`}>
        {isUrgent ? <AlertTriangle className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
      </div>
      <div className="flex-1">
        <p className="font-semibold text-gray-800 dark:text-white">{subscription.name}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{subscription.category}</p>
      </div>
      <div className="text-right">
        <p className={`font-bold ${isUrgent ? 'text-red-600 dark:text-red-400' : isWarning ? 'text-orange-600 dark:text-orange-400' : 'text-blue-600 dark:text-blue-400'}`}>
          {getDaysUntilText(subscription.nextDate)}
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500">{subscription.amount}€</p>
      </div>
    </div>
  );
};

const Alerts = ({ upcoming, subscriptions }) => {
  const weeklyTotal = upcoming?.reduce((sum, sub) => sum + (sub.amount || 0), 0) || 0;
  const upcomingTotal = weeklyTotal;

  if (!upcoming || upcoming.length === 0) {
    return (
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
            <Bell className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="font-bold text-gray-800 dark:text-white">Próximos Pagos</h3>
        </div>
        <p className="text-gray-500 dark:text-gray-400 text-center py-8">No hay pagos próximos en los próximos 7 días</p>
      </div>
    );
  }

  const urgent = upcoming.filter(s => {
    const days = Math.ceil((new Date(s.nextDate) - new Date()) / (1000 * 60 * 60 * 24));
    return days <= 1;
  });

  const warning = upcoming.filter(s => {
    const days = Math.ceil((new Date(s.nextDate) - new Date()) / (1000 * 60 * 60 * 24));
    return days > 1 && days <= 3;
  });

  const normal = upcoming.filter(s => {
    const days = Math.ceil((new Date(s.nextDate) - new Date()) / (1000 * 60 * 60 * 24));
    return days > 3;
  });

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
          <Bell className="w-5 h-5 text-primary-600 dark:text-primary-400" />
        </div>
        <h3 className="font-bold text-gray-800 dark:text-white">Próximos Pagos</h3>
        <span className="ml-auto bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 text-xs font-semibold px-2 py-1 rounded-full">
          {upcoming.length}
        </span>
      </div>
      <div className="space-y-2">
        {urgent.length > 0 && (
          <>
            <p className="text-xs font-semibold text-red-500 dark:text-red-400 uppercase tracking-wide mb-2">Urgente</p>
            {urgent.map(sub => <AlertCard key={sub.id} subscription={sub} />)}
          </>
        )}
        {warning.length > 0 && (
          <>
            <p className="text-xs font-semibold text-orange-500 dark:text-orange-400 uppercase tracking-wide mb-2">Esta semana</p>
            {warning.map(sub => <AlertCard key={sub.id} subscription={sub} />)}
          </>
        )}
        {normal.length > 0 && (
          <>
            <p className="text-xs font-semibold text-blue-500 dark:text-blue-400 uppercase tracking-wide mb-2">Próximamente</p>
            {normal.map(sub => <AlertCard key={sub.id} subscription={sub} />)}
          </>
        )}
      </div>
    </div>
  );
};

export default Alerts;
