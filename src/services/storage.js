export const exportToJSON = (subscriptions, filename = 'subsmanager-backup') => {
  const data = {
    version: '2.0.0',
    exportedAt: new Date().toISOString(),
    subscriptions: subscriptions.map(sub => ({
      ...sub,
      id: undefined,
    })),
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToCSV = (subscriptions, filename = 'subsmanager-export') => {
  const headers = ['Nombre', 'Importe', 'Ciclo', 'Próximo Pago', 'Categoría'];
  const rows = subscriptions.map(sub => [
    sub.name,
    sub.amount,
    sub.cycle,
    sub.nextDate,
    sub.category,
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const importFromJSON = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        
        if (!data.subscriptions || !Array.isArray(data.subscriptions)) {
          reject(new Error('Formato de archivo inválido'));
          return;
        }

        const subscriptions = data.subscriptions.map(sub => ({
          name: sub.name || '',
          amount: parseFloat(sub.amount) || 0,
          cycle: sub.cycle || 'monthly',
          nextDate: sub.nextDate || new Date().toISOString().split('T')[0],
          category: sub.category || 'Others',
          createdAt: new Date().toISOString(),
          notes: sub.notes || '',
        }));

        resolve(subscriptions);
      } catch (error) {
        reject(new Error('Error al parsear el archivo: ' + error.message));
      }
    };

    reader.onerror = () => reject(new Error('Error al leer el archivo'));
    reader.readAsText(file);
  });
};

export const importFromCSV = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const lines = e.target.result.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
          reject(new Error('Archivo CSV vacío o sin datos'));
          return;
        }

        const subscriptions = [];
        
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].match(/("([^"]*)")|([^,]+)/g) || [];
          const [name, amount, cycle, nextDate, category] = values.map(v => 
            (v || '').replace(/^"|"$/g, '').trim()
          );

          if (name) {
            subscriptions.push({
              name,
              amount: parseFloat(amount) || 0,
              cycle: cycle || 'monthly',
              nextDate: nextDate || new Date().toISOString().split('T')[0],
              category: category || 'Others',
              createdAt: new Date().toISOString(),
              notes: '',
            });
          }
        }

        resolve(subscriptions);
      } catch (error) {
        reject(new Error('Error al parsear el archivo CSV: ' + error.message));
      }
    };

    reader.onerror = () => reject(new Error('Error al leer el archivo'));
    reader.readAsText(file);
  });
};

export const generateShareableLink = (subscriptions) => {
  const data = btoa(encodeURIComponent(JSON.stringify(subscriptions.slice(0, 5))));
  return `${window.location.origin}?shared=${data}`;
};

export default {
  exportToJSON,
  exportToCSV,
  importFromJSON,
  importFromCSV,
  generateShareableLink,
};
