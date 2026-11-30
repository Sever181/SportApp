import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SECTIONS } from '../data/sections';

export default function MainScreen({ navigation }: any) {
  const [search, setSearch] = useState('');
  const [filterSport, setFilterSport] = useState<string | null>(null);
  const [filterPrice, setFilterPrice] = useState<string | null>(null);

  const filteredSections = SECTIONS.filter(section => {
    const matchesSearch = section.title.toLowerCase().includes(search.toLowerCase());
    const matchesSport = filterSport ? section.sport === filterSport : true;
    let matchesPrice = true;
    if (filterPrice === 'low') matchesPrice = section.price <= 2000;
    if (filterPrice === 'high') matchesPrice = section.price > 2000;
    return matchesSearch && matchesSport && matchesPrice;
  }).sort((a, b) => a.distance - b.distance);

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Поиск по названию..."
        value={search}
        onChangeText={setSearch}
      />
      <View style={styles.filtersRow}>
        {['Фитнес', 'Бокс', 'Плавание', 'Йога'].map(sport => (
          <TouchableOpacity
            key={sport}
            style={[styles.filterBtn, filterSport === sport && styles.filterBtnActive]}
            onPress={() => setFilterSport(filterSport === sport ? null : sport)}
          >
            <Text style={filterSport === sport ? styles.filterTextActive : styles.filterText}>{sport}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.filtersRow}>
        <TouchableOpacity style={[styles.filterBtn, filterPrice === 'low' && styles.filterBtnActive]} onPress={() => setFilterPrice(filterPrice === 'low' ? null : 'low')}>
          <Text style={filterPrice === 'low' ? styles.filterTextActive : styles.filterText}>До 2000</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterBtn, filterPrice === 'high' && styles.filterBtnActive]} onPress={() => setFilterPrice(filterPrice === 'high' ? null : 'high')}>
          <Text style={filterPrice === 'high' ? styles.filterTextActive : styles.filterText}>От 2000</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredSections}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('SectionDetail', { section: item })}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardDistance}>{item.distance} км</Text>
            </View>
            <Text style={styles.cardInfo}>{item.sport} • {item.address}</Text>
            <Text style={styles.cardPrice}>{item.price} ₽</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Ничего не найдено</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: '#f5f5f5' },
  searchInput: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 10 },
  filtersRow: { flexDirection: 'row', gap: 10, marginBottom: 10, flexWrap: 'wrap' },
  filterBtn: { backgroundColor: '#fff', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#ddd' },
  filterBtnActive: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  filterText: { color: '#333' },
  filterTextActive: { color: '#fff' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 12, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', flex: 1 },
  cardDistance: { color: '#007AFF', fontWeight: 'bold' },
  cardInfo: { color: '#666', marginBottom: 5 },
  cardPrice: { fontSize: 16, fontWeight: 'bold', color: '#2ecc71' },
  empty: { textAlign: 'center', marginTop: 30, color: 'gray' }
});
