// src/screens/FavoritesScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFavorites } from '../context/FavoritesContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import { Listing } from '../types';
import { commonStyles } from '../styles/common';

export default function FavoritesScreen({ navigation }: any) {
  const { isDarkMode } = useTheme();
  const { favorites, removeFavorite } = useFavorites();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const all = await api.getListings();
        const favIds = favorites.map(f => f.id).filter(id => id);
        const filtered = all.filter(l => l && l.id && favIds.includes(l.id));
        setListings(filtered);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [favorites]);

  const renderItem = ({ item }: { item: Listing }) => {
    if (!item || !item.id) return null;
    return (
      <TouchableOpacity
        style={[styles.card, isDarkMode && styles.cardDark]}
        onPress={() => navigation.navigate('PropertyDetail', { listing: item })}
        activeOpacity={0.9}
      >
        <Image source={{ uri: item.image_url || 'https://via.placeholder.com/400' }} style={styles.image} />
        <TouchableOpacity style={styles.removeBtn} onPress={() => removeFavorite(item.id)}>
          <Ionicons name="close-circle" size={28} color="#E11D48" />
        </TouchableOpacity>
        <View style={styles.content}>
          <Text style={[styles.price, isDarkMode && styles.priceDark]}>{item.price_per_month?.toLocaleString() || '0'} ETB/mo</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color={isDarkMode ? '#B0B0C0' : '#6B7280'} />
            <Text style={[styles.location, isDarkMode && styles.locationDark]}>{item.city}</Text>
          </View>
          <Text style={[styles.title, isDarkMode && styles.titleDark]} numberOfLines={1}>{item.title}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) return (
    <View style={[commonStyles.container, isDarkMode && commonStyles.containerDark]}>
      <Text style={[styles.loadingText, isDarkMode && styles.loadingTextDark]}>Loading...</Text>
    </View>
  );

  return (
    <View style={[commonStyles.container, isDarkMode && commonStyles.containerDark]}>
      <View style={[styles.header, isDarkMode && styles.headerDark]}>
        <Text style={[styles.headerTitle, isDarkMode && styles.headerTitleDark]}>Favorites</Text>
        <Text style={[styles.headerCount, isDarkMode && styles.headerCountDark]}>{listings.length} saved</Text>
      </View>
      {listings.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="heart-outline" size={60} color={isDarkMode ? '#808090' : '#D1D5DB'} />
          <Text style={[styles.emptyText, isDarkMode && styles.emptyTextDark]}>No favorites yet</Text>
        </View>
      ) : (
        <FlatList
          data={listings}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 16, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  headerDark: { backgroundColor: '#14141C', borderBottomColor: '#2A2A3A' },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#1F2937' },
  headerTitleDark: { color: '#F0F0F5' },
  headerCount: { fontSize: 14, color: '#6B7280', marginTop: 2 },
  headerCountDark: { color: '#B0B0C0' },
  list: { padding: 16, paddingBottom: 100 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, marginBottom: 16, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 3 },
  cardDark: { backgroundColor: '#14141C', borderWidth: 1, borderColor: '#2A2A3A' },
  image: { width: '100%', height: 180 },
  removeBtn: { position: 'absolute', top: 12, right: 12 },
  content: { padding: 12 },
  price: { fontSize: 18, fontWeight: 'bold', color: '#B59A7A' },
  priceDark: { color: '#C4A882' },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  location: { fontSize: 13, color: '#6B7280', marginLeft: 4 },
  locationDark: { color: '#B0B0C0' },
  title: { fontSize: 14, fontWeight: '500', color: '#1F2937', marginTop: 4 },
  titleDark: { color: '#F0F0F5' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#6B7280', marginTop: 12 },
  emptyTextDark: { color: '#B0B0C0' },
  loadingText: { fontSize: 16, color: '#6B7280', marginTop: 20, textAlign: 'center' },
  loadingTextDark: { color: '#B0B0C0' },
});