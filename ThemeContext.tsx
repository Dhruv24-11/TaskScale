import React, { createContext, useState, useContext, ReactNode } from 'react';

// 1. Define the shape of your Context State
interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

// 2. Create the Context with an undefined default value
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// 3. Create the Provider Component
interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// 4. Create a Custom Hook for easy consumption
export function useTheme() {
  const context = useContext(ThemeContext);
  
  // Guard clause to ensure hook is used within its provider boundary
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  
  return context;
}