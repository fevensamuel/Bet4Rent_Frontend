import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Listing {
  id: string;
  // ... other fields
}

interface FavoritesContextType {
  favorites: Listing[];
  addFavorite: (property: Listing) => void;
  removeFavorite: (propertyId: string) => void;
  toggleFavorite: (property: Listing) => void;   // added
  isFavorite: (propertyId: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const useFavorites = (): FavoritesContextType => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};

interface FavoritesProviderProps {
  children: ReactNode;
}

export const FavoritesProvider: React.FC<FavoritesProviderProps> = ({ children }) => {
  const [favorites, setFavorites] = useState<Listing[]>([]);

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem('favorites');
      if (stored) setFavorites(JSON.parse(stored));
    } catch (e) {
      console.log('Load favorites error', e);
    }
  };

  const saveFavorites = async (newFavs: Listing[]) => {
    setFavorites(newFavs);
    await AsyncStorage.setItem('favorites', JSON.stringify(newFavs));
  };

  const addFavorite = (property: Listing) => {
    if (!property || !property.id) return;
    if (!favorites.find(f => f.id === property.id)) {
      saveFavorites([...favorites, property]);
    }
  };

  const removeFavorite = (propertyId: string) => {
    if (!propertyId) return;
    saveFavorites(favorites.filter(f => f.id !== propertyId));
  };

  const toggleFavorite = (property: Listing) => {
    if (!property || !property.id) return;
    if (isFavorite(property.id)) {
      removeFavorite(property.id);
    } else {
      addFavorite(property);
    }
  };

  const isFavorite = (propertyId: string) => {
    if (!propertyId) return false;
    return favorites.some(f => f.id === propertyId);
  };

  return (
    <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};