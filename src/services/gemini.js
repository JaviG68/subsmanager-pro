import { getSettings } from '../components/Settings/Settings';

const fetchWithRetry = async (url, options, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const res = await fetch(url, options);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      if (i === maxRetries - 1) throw e;
      await new Promise(r => setTimeout(r, 1000 * Math.pow(2, i)));
    }
  }
};

export const callGemini = async (subscriptions, maxRetries = 3) => {
  const settings = getSettings();
  const API_KEY = settings.geminiApiKey || import.meta.env.VITE_GEMINI_API_KEY || '';
  const model = settings.geminiModel || 'gemini-2.0-flash';

  if (!API_KEY) {
    return { advice: ['Configura tu API key de Gemini en Configuración para recibir recomendaciones.'] };
  }

  const prompt = {
    contents: [{
      parts: [{
        text: `Eres un asesor financiero experto. Analiza las siguientes suscripciones y proporciona 3-5 consejos breves y específicos de ahorro. 
        
Formatea la respuesta como JSON con este formato:
{
  "advice": ["consejo1", "consejo2", "consejo3"]
}

Suscripciones:
${JSON.stringify(subscriptions.map(s => ({
  nombre: s.name,
  cantidad: s.amount,
  ciclo: s.cycle,
  categoria: s.category
})))}`
      }]
    }]
  };

  try {
    const data = await fetchWithRetry(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prompt)
      },
      maxRetries
    );

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    
    return { advice: [text] };
  } catch (error) {
    console.error('Gemini API Error:', error);
    return { advice: ['Error al conectar con el servicio de IA. Intenta más tarde.'] };
  }
};

export const analyzeSpending = async (subscriptions) => {
  if (!subscriptions.length) {
    return { summary: 'No hay suficientes datos para analizar.', categories: [] };
  }

  const totalMonthly = subscriptions.reduce((acc, s) => {
    const monthly = s.cycle === 'yearly' ? s.amount / 12 :
                     s.cycle === 'biannual' ? s.amount / 6 :
                     s.cycle === 'quarterly' ? s.amount / 4 :
                     s.cycle === 'bimonthly' ? s.amount / 2 : s.amount;
    return acc + monthly;
  }, 0);

  const byCategory = subscriptions.reduce((acc, s) => {
    acc[s.category] = (acc[s.category] || 0) + (s.amount / (s.cycle === 'yearly' ? 12 : s.cycle === 'biannual' ? 6 : s.cycle === 'quarterly' ? 4 : s.cycle === 'bimonthly' ? 2 : 1));
    return acc;
  }, {});

  const categories = Object.entries(byCategory).map(([name, value]) => ({
    name,
    value: Math.round(value * 100) / 100,
    percentage: Math.round((value / totalMonthly) * 100)
  }));

  return {
    summary: `Gasto mensual total: €${totalMonthly.toFixed(2)}`,
    categories: categories.sort((a, b) => b.value - a.value),
    totalMonthly: Math.round(totalMonthly * 100) * 100
  };
};

export default { callGemini, analyzeSpending };
