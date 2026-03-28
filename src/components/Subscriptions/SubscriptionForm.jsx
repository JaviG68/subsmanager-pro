import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { BILLING_CYCLES, CATEGORIES, createSubscription } from '../../models/subscription';
import Button from '../UI/Button';
import Input from '../UI/Input';
import * as Icons from 'lucide-react';

const CycleButton = ({ cycle, isSelected, onClick }) => {
  const Icon = Icons[cycle.icon] || Icons.Calendar;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex items-center gap-2 p-3 rounded-xl border transition-all text-sm font-medium
        ${isSelected 
          ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-300' 
          : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'
        }
      `}
    >
      <Icon className="w-4 h-4" />
      {cycle.label}
    </button>
  );
};

const CategoryButton = ({ category, isSelected, onClick }) => {
  const Icon = Icons[category.icon] || Icons.Tag;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all text-sm font-medium
        ${isSelected 
          ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300' 
          : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-500'
        }
      `}
    >
      <Icon className="w-4 h-4" />
      {category.label}
    </button>
  );
};

const SubscriptionForm = ({ onSubmit, onCancel, initialData = null, loading = false }) => {
  const [form, setForm] = useState(() => createSubscription(initialData || {}));

  useEffect(() => {
    if (initialData) {
      setForm(createSubscription(initialData));
    }
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Nombre"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Netflix, Spotify..."
          required
        />
        <Input
          label="Importe (€)"
          type="number"
          step="0.01"
          min="0"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          placeholder="9.99"
          required
        />
      </div>

      <Input
        label="Próximo Pago"
        type="date"
        value={form.nextDate}
        onChange={(e) => setForm({ ...form, nextDate: e.target.value })}
        required
      />

      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
          Ciclo de Pago
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {BILLING_CYCLES.map(cycle => (
            <CycleButton
              key={cycle.value}
              cycle={cycle}
              isSelected={form.cycle === cycle.value}
              onClick={() => setForm({ ...form, cycle: cycle.value })}
            />
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
          Categoría
        </label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map(cat => (
            <CategoryButton
              key={cat.value}
              category={cat}
              isSelected={form.category === cat.value}
              onClick={() => setForm({ ...form, category: cat.value })}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancelar
        </Button>
        <Button type="submit" loading={loading} className="flex-1">
          {initialData ? 'Guardar Cambios' : 'Añadir Suscripción'}
        </Button>
      </div>
    </form>
  );
};

export default SubscriptionForm;
