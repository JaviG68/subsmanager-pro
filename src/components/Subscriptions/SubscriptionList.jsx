import { useState, useMemo } from 'react';
import { Search, Filter, Plus, Download, Upload } from 'lucide-react';
import SubscriptionCard from './SubscriptionCard';
import SubscriptionForm from './SubscriptionForm';
import Modal from '../UI/Modal';
import Button from '../UI/Button';
import { CATEGORIES, BILLING_CYCLES } from '../../models/subscription';

const SubscriptionList = ({
  subscriptions,
  onAdd,
  onEdit,
  onDelete,
  onImport,
  onExportJSON,
  onExportCSV,
}) => {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterCycle, setFilterCycle] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSub, setEditingSub] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [loading, setLoading] = useState(false);

  const filtered = useMemo(() => {
    return subscriptions.filter(sub => {
      const matchSearch = sub.name.toLowerCase().includes(search.toLowerCase());
      const matchCategory = !filterCategory || sub.category === filterCategory;
      const matchCycle = !filterCycle || sub.cycle === filterCycle;
      return matchSearch && matchCategory && matchCycle;
    });
  }, [subscriptions, search, filterCategory, filterCycle]);

  const handleAdd = async (data) => {
    setLoading(true);
    await onAdd(data);
    setLoading(false);
    setShowAddForm(false);
  };

  const handleEdit = async (data) => {
    setLoading(true);
    await onEdit(editingSub.id, data);
    setLoading(false);
    setEditingSub(null);
  };

  const handleFileImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result;
        if (file.name.endsWith('.json')) {
          const data = JSON.parse(text);
          if (data.subscriptions) {
            await onImport(data.subscriptions);
          }
        } else if (file.name.endsWith('.csv')) {
          const lines = text.split('\n').filter(l => l.trim());
          const subs = [];
          for (let i = 1; i < lines.length; i++) {
            const [name, amount, cycle, nextDate, category] = lines[i].split(',').map(v => v.replace(/"/g, ''));
            if (name) {
              subs.push({ name, amount: parseFloat(amount) || 0, cycle: cycle || 'monthly', nextDate: nextDate || new Date().toISOString().split('T')[0], category: category || 'Others' });
            }
          }
          await onImport(subs);
        }
      } catch (error) {
        console.error('Import error:', error);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9 sm:pl-10 text-sm"
          />
        </div>

        <div className="flex gap-1.5 sm:gap-2 flex-wrap">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            icon={Filter}
          >
            <span className="hidden sm:inline">Filtros</span>
          </Button>

          <div className="relative">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowExportMenu(!showExportMenu)}
              icon={Download}
            >
              <span className="hidden sm:inline">Exportar</span>
            </Button>
            {showExportMenu && (
              <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-10 min-w-[140px] sm:min-w-[160px]">
                <button
                  onClick={() => { onExportJSON(); setShowExportMenu(false); }}
                  className="w-full px-3 sm:px-4 py-2 text-left text-xs sm:text-sm hover:bg-gray-50 flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5" /> JSON
                </button>
                <button
                  onClick={() => { onExportCSV(); setShowExportMenu(false); }}
                  className="w-full px-3 sm:px-4 py-2 text-left text-xs sm:text-sm hover:bg-gray-50 flex items-center gap-2"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
                <label className="w-full px-3 sm:px-4 py-2 text-left text-xs sm:text-sm hover:bg-gray-50 flex items-center gap-2 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Importar
                  <input type="file" accept=".json,.csv" onChange={handleFileImport} className="hidden" />
                </label>
              </div>
            )}
          </div>

          <Button size="sm" onClick={() => setShowAddForm(true)} icon={Plus}>
            Añadir
          </Button>
        </div>
      </div>

      {showFilters && (
        <div className="card flex flex-wrap gap-4 animate-slide-up">
          <div className="flex-1 min-w-[150px]">
            <label className="label">Categoría</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="input"
            >
              <option value="">Todas</option>
              {CATEGORIES.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="label">Ciclo</label>
            <select
              value={filterCycle}
              onChange={(e) => setFilterCycle(e.target.value)}
              className="input"
            >
              <option value="">Todos</option>
              {BILLING_CYCLES.map(cycle => (
                <option key={cycle.value} value={cycle.value}>{cycle.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            {subscriptions.length === 0 
              ? 'No tienes suscripciones aún' 
              : 'No hay resultados para los filtros aplicados'
            }
          </p>
          {subscriptions.length === 0 && (
            <Button onClick={() => setShowAddForm(true)} icon={Plus}>
              Añadir tu primera suscripción
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(sub => (
            <SubscriptionCard
              key={sub.id}
              subscription={sub}
              onEdit={(s) => setEditingSub(s)}
              onDelete={onDelete}
              onClick={() => setEditingSub(sub)}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={showAddForm}
        onClose={() => setShowAddForm(false)}
        title="Nueva Suscripción"
        size="lg"
      >
        <SubscriptionForm
          onSubmit={handleAdd}
          onCancel={() => setShowAddForm(false)}
          loading={loading}
        />
      </Modal>

      <Modal
        isOpen={!!editingSub}
        onClose={() => setEditingSub(null)}
        title="Editar Suscripción"
        size="lg"
      >
        {editingSub && (
          <SubscriptionForm
            initialData={editingSub}
            onSubmit={handleEdit}
            onCancel={() => setEditingSub(null)}
            loading={loading}
          />
        )}
      </Modal>
    </div>
  );
};

export default SubscriptionList;
