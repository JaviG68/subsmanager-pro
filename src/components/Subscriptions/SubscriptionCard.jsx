import { Edit2, Trash2, Calendar, Tag } from 'lucide-react';
import { getCategoryInfo, getMonthlyAmount, isUpcoming } from '../../models/subscription';
import { formatCurrency, getDaysUntilText } from '../../utils/formatters';
import * as Icons from 'lucide-react';

const SubscriptionCard = ({ subscription, onEdit, onDelete, onClick }) => {
  const category = getCategoryInfo(subscription.category);
  const monthly = getMonthlyAmount(subscription);
  const upcoming = isUpcoming(subscription, 7);

  const Icon = Icons[category.icon] || Icons.Tag;

  return (
    <div 
      onClick={onClick}
      className={`
        card cursor-pointer hover:shadow-lg transition-all group
        ${upcoming ? 'ring-2 ring-orange-200 dark:ring-orange-800' : ''}
      `}
    >
      <div className="flex items-start gap-4">
        <div 
          className="p-3 rounded-xl flex-shrink-0"
          style={{ backgroundColor: `${category.color}15` }}
        >
          <Icon className="w-6 h-6" style={{ color: category.color }} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-gray-800 dark:text-white truncate">{subscription.name}</h3>
              <p className="text-xs text-gray-400 dark:text-gray-500 font-medium">{category.label}</p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-gray-800 dark:text-white">
                {formatCurrency(subscription.amount)}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                {formatCurrency(monthly)}/mes
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2 text-sm">
              <Calendar className={`w-4 h-4 ${upcoming ? 'text-orange-500 dark:text-orange-400' : 'text-gray-400 dark:text-gray-500'}`} />
              <span className={upcoming ? 'text-orange-600 dark:text-orange-400 font-medium' : 'text-gray-500 dark:text-gray-400'}>
                {getDaysUntilText(subscription.nextDate)}
              </span>
            </div>

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={(e) => { e.stopPropagation(); onEdit(subscription); }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(subscription.id); }}
                className="p-2 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionCard;
