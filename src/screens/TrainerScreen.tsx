import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

export default function TrainerScreen() {
  const [bookings, setBookings] = useState<any[]>([]);

  const loadBookings = async () => {
    const b = await AsyncStorage.getItem('@bookings'); // Записи
    const s = await AsyncStorage.getItem('@subscriptions'); // Абонементы
    
    const allBookings = [
      ...(b ? JSON.parse(b) : []),
      ...(s ? JSON.parse(s) : [])
    ];
    setBookings(allBookings);
  };

  useFocusEffect(
    React.useCallback(() => {
      loadBookings();
    }, [])
  );

  const handleCancel = (booking: any) => {
    Alert.alert('Отмена занятия', 'Вы уверены, что хотите отменить?', [
      { text: 'Нет', style: 'cancel' },
      { text: 'Да', style: 'destructive', onPress: async () => {
          await Notifications.scheduleNotificationAsync({
            content: { title: 'Внимание! Тренировка отменена', body: 'Тренер отменил занятие: ' + booking.title },
            trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 1 },
          });
          // Удаляем из всех мест
          const updatedBookings = (await AsyncStorage.getItem('@bookings')) ? JSON.parse((await AsyncStorage.getItem('@bookings')) as string).filter((b: any) => b.id !== booking.id) : [];
          const updatedSubs = (await AsyncStorage.getItem('@subscriptions')) ? JSON.parse((await AsyncStorage.getItem('@subscriptions')) as string).filter((s: any) => s.id !== booking.id) : [];
          
          await AsyncStorage.setItem('@bookings', JSON.stringify(updatedBookings));
          await AsyncStorage.setItem('@subscriptions', JSON.stringify(updatedSubs));
          
          setBookings([...updatedBookings, ...updatedSubs]);
          Alert.alert('Готово', 'Занятие отменено');
        } 
      }
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Панель тренера</Text>
      <Text style={styles.subtitle}>Записи и абонементы</Text>

      <FlatList
        data={bookings}
        keyExtractor={(item, index) => index.toString()}
        ListEmptyComponent={<Text style={styles.empty}>Пока никто не записался</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSub}>Клиент: {item.date || 'Абонемент'}</Text>
            </View>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => handleCancel(item)}>
              <Ionicons name="close-circle" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 5 },
  subtitle: { fontSize: 16, color: 'gray', marginBottom: 20 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: 'bold' },
  cardSub: { fontSize: 12, color: 'gray', marginTop: 4 },
  cancelBtn: { backgroundColor: '#ff4444', padding: 10, borderRadius: 50 },
  empty: { textAlign: 'center', color: 'gray', marginTop: 20 }
});
