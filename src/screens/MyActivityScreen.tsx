import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function MyActivityScreen() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);

  // Загрузка данных при открытии экрана
  React.useEffect(() => {
    const load = async () => {
      const b = await AsyncStorage.getItem('@bookings');
      const s = await AsyncStorage.getItem('@subscriptions');
      if (b) setBookings(JSON.parse(b));
      if (s) setSubscriptions(JSON.parse(s));
    };
    load();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Мои абонементы</Text>
      {subscriptions.length === 0 ? <Text style={styles.empty}>Нет купленных абонементов</Text> : 
        subscriptions.map((sub, i) => (
          <View key={i} style={styles.card}><Text style={styles.cardTitle}>{sub.title}</Text><Text style={styles.status}>✅ Активен</Text></View>
        ))
      }

      <Text style={styles.header}>Мои записи</Text>
      {bookings.length === 0 ? <Text style={styles.empty}>Вы пока никуда не записались</Text> : 
        bookings.map((b, i) => (
          <View key={i} style={styles.card}><Text style={styles.cardTitle}>{b.title}</Text><Text style={styles.status}>Записан</Text></View>
        ))
      }
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  header: { fontSize: 20, fontWeight: 'bold', marginTop: 10, marginBottom: 15 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between' },
  cardTitle: { fontSize: 16, fontWeight: '600' },
  status: { color: '#2ecc71', fontWeight: 'bold' },
  empty: { color: 'gray', fontStyle: 'italic', marginBottom: 20 }
});
