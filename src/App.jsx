import { useState, useEffect } from 'react';
import { Activity, Sun, Moon, Trash2, RefreshCw, LogIn, UserPlus, Settings as SettingsIcon } from 'lucide-react';
import { exportToJSON, exportToCSV } from './services/storage';
import { useSubscriptions } from './hooks/useSubscriptions';
import { useTheme } from './hooks/useTheme';
import { firebaseService } from './services/firebase';
import Dashboard from './components/Dashboard/Dashboard';
import SubscriptionList from './components/Subscriptions/SubscriptionList';
import AuthScreen from './components/Auth/AuthScreen';
import Settings from './components/Settings/Settings';
import Button from './components/UI/Button';

const App = () => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const [activeView, setActiveView] = useState('dashboard');

  const {
    subscriptions,
    loading: subsLoading,
    metrics,
    byCategory,
    byCategoryYearly,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    deleteAllSubscriptions,
    importSubscriptions,
  } = useSubscriptions(user);

  useEffect(() => {
    const unsubscribe = firebaseService.auth.onAuthStateChanged((u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    if (user?.uid === 'demo-user') {
      setUser(null);
    } else {
      await firebaseService.auth.signOut();
    }
  };

  const handleDeleteAll = async () => {
    if (window.confirm('¿Estás seguro de que quieres eliminar todas las suscripciones? Esta acción no se puede deshacer.')) {
      await deleteAllSubscriptions();
    }
  };

  const handleExportJSON = () => {
    exportToJSON(subscriptions);
  };

  const handleExportCSV = () => {
    exportToCSV(subscriptions);
  };

  const handleImport = async (subs) => {
    await importSubscriptions(subs);
  };

  if (loading || subsLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="flex items-center gap-3 text-primary-600">
          <RefreshCw className="w-6 h-6 animate-spin" />
          <span className="font-semibold">Cargando...</span>
        </div>
      </div>
    );
  }

  if (!user && !showAuth) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center ${isDark ? 'bg-gray-900' : 'bg-gray-50'} p-4`}>
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 bg-primary-600 rounded-2xl shadow-lg shadow-primary-600/20 mb-4">
            <Activity className="text-white w-10 h-10" />
          </div>
          <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
            SubManager <span className="text-primary-600">Pro</span>
          </h1>
          <p className={`mt-2 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Gestiona tus suscripciones
          </p>
        </div>
        <Button onClick={() => setShowAuth(true)} icon={LogIn} size="lg">
          Iniciar Sesión
        </Button>
        {firebaseService.isConfigured && (
          <p className={`mt-4 text-sm ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            Firebase configurado - Tus datos se guardarán en la nube
          </p>
        )}
      </div>
    );
  }

  if (!user && showAuth) {
    return (
      <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => setShowAuth(false)}
            className={`text-sm ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-700'}`}
          >
            ← Volver
          </button>
        </div>
        <AuthScreen onDemo={() => setUser({ uid: 'demo-user', email: 'guest@demo.local' })} />
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'} transition-colors`}>
      <header className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b sticky top-0 z-40 transition-colors`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary-600 rounded-xl">
                <Activity className="text-white w-6 h-6" />
              </div>
              <div>
                <h1 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
                  SubManager <span className="text-primary-600">Pro</span>
                </h1>
              </div>
            </div>

            <nav className={`flex items-center gap-1 ${isDark ? 'bg-gray-700' : 'bg-gray-100'} p-1 rounded-xl`}>
              <button
                onClick={() => setActiveView('dashboard')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeView === 'dashboard'
                    ? `${isDark ? 'bg-gray-600 text-primary-400' : 'bg-white text-primary-600'} shadow-sm`
                    : `${isDark ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-800'}`
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveView('subscriptions')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeView === 'subscriptions'
                    ? `${isDark ? 'bg-gray-600 text-primary-400' : 'bg-white text-primary-600'} shadow-sm`
                    : `${isDark ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-800'}`
                }`}
              >
                Suscripciones
              </button>
            </nav>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSettings(true)}
                className={`p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors ${isDark ? 'text-gray-300' : 'text-gray-600'}`}
                title="Configuración"
              >
                <SettingsIcon className="w-5 h-5" />
              </button>
              <button
                onClick={toggleTheme}
                className={`p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors ${isDark ? 'text-gray-300' : 'text-gray-600'}`}
                title={isDark ? 'Modo claro' : 'Modo oscuro'}
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <button
                onClick={handleDeleteAll}
                className={`p-2 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-xl transition-colors ${isDark ? 'text-gray-300 hover:text-red-400' : 'text-gray-600 hover:text-red-600'}`}
                title="Borrar todo"
              >
                <Trash2 className="w-5 h-5" />
              </button>
              <button
                onClick={handleLogout}
                className={`p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors ${isDark ? 'text-gray-300' : 'text-gray-600'}`}
                title="Cerrar sesión"
              >
                <LogIn className="w-5 h-5 rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-full mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8">
        {activeView === 'dashboard' ? (
          <div className="space-y-4 sm:space-y-6">
            <Dashboard
              subscriptions={subscriptions}
              metrics={{ ...metrics, upcoming: metrics.upcoming }}
              byCategory={byCategory}
              byCategoryYearly={byCategoryYearly}
            />
            <div className="grid grid-cols-1 md:grid-cols-1 gap-4 sm:gap-6">
              <div className="card">
                <h3 className={`font-bold ${isDark ? 'text-white' : 'text-gray-800'} mb-3`}>Información</h3>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} mb-2`}>
                  {user?.email}
                </p>
                <div className="text-xs text-green-600 dark:text-green-400">
                  {firebaseService.isConfigured ? 'Firebase conectado' : 'Modo local'}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-6">
            <SubscriptionList
              subscriptions={subscriptions}
              onAdd={addSubscription}
              onEdit={updateSubscription}
              onDelete={deleteSubscription}
              onImport={handleImport}
              onExportJSON={handleExportJSON}
              onExportCSV={handleExportCSV}
            />
          </div>
        )}
      </main>

      <Settings isOpen={showSettings} onClose={() => setShowSettings(false)} currentUser={user} />
    </div>
  );
};

export default App;
