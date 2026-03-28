import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Key, Save, X, Check, UserPlus, Users, Trash2, Mail } from 'lucide-react';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import { firebaseService } from '../../services/firebase';

const STORAGE_KEY = 'subsmanager_settings';
const USERS_KEY = 'subsmanager_users';

const DEFAULT_SETTINGS = {
  geminiApiKey: '',
  geminiModel: 'gemini-2.0-flash',
};

const MODELS = [
  { value: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash (Rápido)' },
  { value: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash' },
  { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro (Mejor calidad)' },
];

const Settings = ({ isOpen, onClose, currentUser }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [activeTab, setActiveTab] = useState('api');
  const [users, setUsers] = useState([]);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [creatingUser, setCreatingUser] = useState(false);
  const [userMessage, setUserMessage] = useState({ type: '', text: '' });

  const isAdmin = currentUser?.email === 'admin@subsmanager.local' || currentUser?.email?.includes('admin');

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(stored) });
      } catch (e) {
        console.error('Error loading settings:', e);
      }
    }

    const storedUsers = localStorage.getItem(USERS_KEY);
    if (storedUsers) {
      try {
        setUsers(JSON.parse(storedUsers));
      } catch (e) {
        console.error('Error loading users:', e);
      }
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    if (window.confirm('¿Borrar todas las suscripciones? Esta acción no se puede deshacer.')) {
      localStorage.removeItem('subsmanager_subscriptions');
      window.location.reload();
    }
  };

  const handleCreateUser = async () => {
    if (!newUserEmail || !newUserPassword) {
      setUserMessage({ type: 'error', text: 'Completa todos los campos' });
      return;
    }

    if (newUserPassword.length < 6) {
      setUserMessage({ type: 'error', text: 'La contraseña debe tener al menos 6 caracteres' });
      return;
    }

    setCreatingUser(true);
    setUserMessage({ type: '', text: '' });

    try {
      if (firebaseService.isConfigured) {
        await firebaseService.auth.signUpWithEmail(newUserEmail, newUserPassword);
        const newUser = {
          email: newUserEmail,
          createdAt: new Date().toISOString(),
          role: 'user'
        };
        const updatedUsers = [...users, newUser];
        setUsers(updatedUsers);
        localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
        setUserMessage({ type: 'success', text: 'Usuario creado correctamente' });
        setNewUserEmail('');
        setNewUserPassword('');
      } else {
        setUserMessage({ type: 'error', text: 'Firebase no está configurado' });
      }
    } catch (error) {
      setUserMessage({ type: 'error', text: error.message.replace('Firebase: ', '') });
    } finally {
      setCreatingUser(false);
    }
  };

  const tabs = [
    { id: 'api', label: 'API Keys', icon: Key },
  ];

  if (firebaseService.isConfigured) {
    tabs.push({ id: 'users', label: 'Usuarios', icon: Users });
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Configuración" size="lg">
      <div className="flex gap-4 mb-6 border-b border-gray-200 dark:border-gray-700 pb-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'api' && (
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Key className="w-5 h-5 text-primary-600" />
              <h4 className="font-semibold text-gray-800 dark:text-white">API de Gemini</h4>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="label">API Key</label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={settings.geminiApiKey}
                    onChange={(e) => setSettings({ ...settings, geminiApiKey: e.target.value })}
                    placeholder="Introduce tu API key de Google AI Studio"
                    className="input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showKey ? <X className="w-5 h-5" /> : <Check className="w-5 h-5" />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Obtén tu API key en <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">Google AI Studio</a>
                </p>
              </div>

              <div>
                <label className="label">Modelo</label>
                <select
                  value={settings.geminiModel}
                  onChange={(e) => setSettings({ ...settings, geminiModel: e.target.value })}
                  className="input"
                >
                  {MODELS.map(model => (
                    <option key={model.value} value={model.value}>{model.label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="flex items-center gap-2 mb-4">
              <SettingsIcon className="w-5 h-5 text-red-500" />
              <h4 className="font-semibold text-gray-800 dark:text-white">Zona Peligrosa</h4>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
              Borra todos los datos locales de la aplicación.
            </p>
            <Button variant="danger" onClick={handleClear}>
              Borrar todos los datos
            </Button>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={onClose} className="flex-1">
              Cancelar
            </Button>
            <Button onClick={handleSave} className="flex-1" icon={saved ? Check : Save}>
              {saved ? 'Guardado' : 'Guardar'}
            </Button>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <UserPlus className="w-5 h-5 text-primary-600" />
              <h4 className="font-semibold text-gray-800 dark:text-white">Crear Nuevo Usuario</h4>
            </div>

            {!firebaseService.isConfigured ? (
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                <p className="text-amber-700 dark:text-amber-400 text-sm">
                  Configura Firebase primero para poder crear usuarios.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="label">Email</label>
                  <input
                    type="email"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    placeholder="usuario@ejemplo.com"
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Contraseña</label>
                  <input
                    type="password"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="input"
                  />
                </div>
                {userMessage.text && (
                  <div className={`p-3 rounded-xl text-sm ${
                    userMessage.type === 'error' 
                      ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400' 
                      : 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                  }`}>
                    {userMessage.text}
                  </div>
                )}
                <Button onClick={handleCreateUser} loading={creatingUser} icon={UserPlus} className="w-full">
                  Crear Usuario
                </Button>
              </div>
            )}
          </div>

          {users.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Users className="w-5 h-5 text-primary-600" />
                <h4 className="font-semibold text-gray-800 dark:text-white">Usuarios Registrados</h4>
              </div>
              <div className="space-y-2">
                {users.map((user, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{user.email}</span>
                    </div>
                    <span className="text-xs text-gray-500">{user.role}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};

export const getSettings = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export default Settings;
