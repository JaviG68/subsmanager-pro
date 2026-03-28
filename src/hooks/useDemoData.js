import { useState, useCallback } from 'react';
import { generateDemoData, generateId } from '../utils/generators';

export const useDemoData = () => {
  const [isDemoMode, setIsDemoMode] = useState(false);

  const generateDemo = useCallback((count = 12) => {
    const demoData = generateDemoData(count);
    return demoData.map(sub => ({
      ...sub,
      id: generateId(),
    }));
  }, []);

  const enterDemoMode = useCallback(() => {
    setIsDemoMode(true);
  }, []);

  const exitDemoMode = useCallback(() => {
    setIsDemoMode(false);
  }, []);

  return {
    isDemoMode,
    generateDemo,
    enterDemoMode,
    exitDemoMode,
  };
};

export default useDemoData;
