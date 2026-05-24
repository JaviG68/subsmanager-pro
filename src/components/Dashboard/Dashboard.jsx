import MetricsCards from './MetricsCards';
import Alerts from './Alerts';
import BarChartComponent from '../Charts/BarChart';
import PieChartComponent from '../Charts/PieChart';

const Dashboard = ({ subscriptions, metrics, byCategory, byCategoryYearly }) => {
  return (
    <div className="space-y-4 sm:space-y-6">
      <MetricsCards metrics={metrics} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Mensual por Categoría</h3>
          <div className="min-h-[200px] sm:min-h-[250px]">
            <PieChartComponent data={byCategory} />
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Anual por Categoría</h3>
          <div className="min-h-[200px] sm:min-h-[250px]">
            <BarChartComponent data={byCategoryYearly} />
          </div>
        </div>
      </div>

      <Alerts upcoming={metrics.upcoming} subscriptions={subscriptions} />
    </div>
  );
};

export default Dashboard;
