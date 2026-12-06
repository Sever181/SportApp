import React, { useState } from 'react';
import { View, Text, StyleSheet, Button, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useFocusEffect } from '@react-navigation/native';

export default function AdminScreen() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);

  const loadData = async () => {
    const b = await AsyncStorage.getItem('@bookings');
    const s = await AsyncStorage.getItem('@subscriptions');
    setBookings(b ? JSON.parse(b) : []);
    setSubscriptions(s ? JSON.parse(s) : []);
  };

  // Обновляем данные каждый раз, когда открываем вкладку
  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const totalRevenue = subscriptions.reduce((acc, sub) => acc + (sub.price * 4), 0);

  const handleExport = async () => {
    const data = JSON.stringify({ bookings, subscriptions });
    const path = FileSystem.documentDirectory + 'sportapp_backup.json';
    await FileSystem.writeAsStringAsync(path, data);
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(path);
    } else {
      Alert.alert('Ошибка', 'Функция "Поделиться" недоступна');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Админ-панель</Text>
      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>Статистика</Text>
        <Text style={styles.statText}>Всего записей: {bookings.length}</Text>
        <Text style={styles.statText}>Выручка: {totalRevenue.toLocaleString()} ₽</Text>
      </View>

      <View style={styles.exportCard}>
        <Text style={styles.exportTitle}>Выгрузка данных</Text>
        <Button title="📤 Поделиться БД" color="#007AFF" onPress={handleExport} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  statsCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 20 },
  statsTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  statText: { fontSize: 16, color: '#333', marginBottom: 5 },
  exportCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12 },
  exportTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 }
});
