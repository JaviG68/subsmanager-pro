import { useState } from 'react';
import MetricsCards from './MetricsCards';
import Alerts from './Alerts';
import BarChartComponent from '../Charts/BarChart';
import LineChartComponent from '../Charts/LineChart';
import PieChartComponent from '../Charts/PieChart';
import { BarChart3, PieChart, TrendingUp } from 'lucide-react';

const Dashboard = ({ subscriptions, metrics, byCategory }) => {
  const [activeChart, setActiveChart] = useState('bar');

  const chartTabs = [
    { id: 'bar', label: 'Por Categoría', icon: BarChart3 },
    { id: 'pie', label: 'Distribución', icon: PieChart },
    { id: 'line', label: 'Evolución', icon: TrendingUp },
  ];

  const renderChart = () => {
    switch (activeChart) {
      case 'bar':
        return <BarChartComponent data={byCategory} />;
      case 'pie':
        return <PieChartComponent data={byCategory} />;
      case 'line':
        return <LineChartComponent subscriptions={subscriptions} byCategory={byCategory} />;
      default:
        return <BarChartComponent data={byCategory} />;
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <MetricsCards metrics={metrics} />

      <div className="space-y-4 sm:space-y-6">
        <div className="card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 sm:mb-6">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white">Análisis de Gastos</h3>
            <div className="flex gap-1 bg-gray-100 p-1 rounded-xl self-start sm:self-center">
              {chartTabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveChart(tab.id)}
                  className={`
                    flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors
                    ${activeChart === tab.id 
                      ? 'bg-white text-primary-600 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                    }
                  `}
                >
                  <tab.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span className="hidden xs:inline">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="min-h-[200px] sm:min-h-[250px]">
            {renderChart()}
          </div>
        </div>

        <Alerts upcoming={metrics.upcoming} />
      </div>
    </div>
  );
};

export default Dashboard;
