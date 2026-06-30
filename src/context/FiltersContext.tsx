// context/FiltersContext.tsx
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { PropertyCategory } from '../types';

export interface Filters {
  search: string;
  city: string;
  min_price: string;
  max_price: string;
  bedrooms: number | null;
  category: PropertyCategory;
  transaction_type: 'All' | 'Rent' | 'Purchase';
  daily_budget: string;
  show_only_available: boolean;
}

interface FiltersContextType {
  filters: Filters;
  setFilters: (newFilters: Partial<Filters>) => void;
  resetFilters: () => void;
}

const defaultFilters: Filters = {
  search: '',
  city: '',
  min_price: '',
  max_price: '',
  bedrooms: null,
  category: 'All',
  transaction_type: 'All',
  daily_budget: '',
  show_only_available: false,
};

const FiltersContext = createContext<FiltersContextType | undefined>(undefined);

// Provider component
export function FiltersProvider({ children }: { children: ReactNode }) {
  const [filters, setFiltersState] = useState<Filters>(defaultFilters);

  const setFilters = (newFilters: Partial<Filters>) => {
    setFiltersState((prev) => ({ ...prev, ...newFilters }));
  };

  const resetFilters = () => {
    setFiltersState(defaultFilters);
  };

  return (
    <FiltersContext.Provider value={{ filters, setFilters, resetFilters }}>
      {children}
    </FiltersContext.Provider>
  );
}

// Hook to use the context
export function useFilters() {
  const context = useContext(FiltersContext);
  if (context === undefined) {
    throw new Error('useFilters must be used within a FiltersProvider');
  }
  return context;
}

// Also export the provider as default (optional)
export default FiltersProvider;