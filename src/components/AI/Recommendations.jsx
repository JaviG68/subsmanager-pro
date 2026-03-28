import { useState } from 'react';
import { Sparkles, Brain, Lightbulb, Loader2 } from 'lucide-react';
import Button from '../UI/Button';
import { callGemini } from '../../services/gemini';

const Recommendations = ({ subscriptions }) => {
  const [advice, setAdvice] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await callGemini(subscriptions);
      if (result.advice) {
        setAdvice(result.advice);
      } else {
        setError('No se pudieron obtener recomendaciones');
      }
    } catch (err) {
      setError('Error al conectar con el servicio de IA');
    } finally {
      setLoading(false);
    }
  };

  const hasSubscriptions = subscriptions.length > 0;

  return (
    <div className="card">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-accent-100 dark:bg-accent-900/30 rounded-lg">
          <Sparkles className="w-5 h-5 text-accent-600 dark:text-accent-400" />
        </div>
        <div>
          <h3 className="font-bold text-gray-800 dark:text-white">Asistente IA</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Consejos personalizados de ahorro</p>
        </div>
      </div>

      {advice.length > 0 ? (
        <div className="space-y-3 mb-6">
          {advice.map((item, index) => (
            <div 
              key={index}
              className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <Lightbulb className="w-5 h-5 text-accent-500 dark:text-accent-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">{item}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 mb-6">
          <Brain className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {hasSubscriptions 
              ? 'Analiza tus suscripciones y recibe consejos personalizados de ahorro'
              : 'Añade suscripciones para obtener recomendaciones personalizadas'
            }
          </p>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-sm rounded-xl">
          {error}
        </div>
      )}

      <Button
        onClick={handleAnalyze}
        loading={loading}
        disabled={!hasSubscriptions}
        className="w-full"
        icon={loading ? Loader2 : Sparkles}
      >
        {loading ? 'Analizando...' : 'Obtener Recomendaciones'}
      </Button>
    </div>
  );
};

export default Recommendations;
