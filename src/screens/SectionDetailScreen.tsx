import React, { useState } from 'react';
import { View, Text, StyleSheet, Button, ScrollView, Alert, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SectionDetailScreen({ route }: any) {
  const { section } = route.params;
  const [isPaymentModalVisible, setPaymentModalVisible] = useState(false);
  const [isProcessing, setProcessing] = useState(false);

  const handleBooking = async () => {
    try {
      const existing = await AsyncStorage.getItem('@bookings');
      console.log('=== ТЕКУЩИЕ ЗАПИСИ ===', existing); // Отладка
      
      const bookings = existing ? JSON.parse(existing) : [];
      const newBookings = [...bookings, { ...section, date: new Date().toLocaleString() }];
      
      await AsyncStorage.setItem('@bookings', JSON.stringify(newBookings));
      
      // Проверяем, что сохранилось
      const check = await AsyncStorage.getItem('@bookings');
      console.log('=== ПОСЛЕ СОХРАНЕНИЯ ===', check); // Отладка
      
      Alert.alert('Успех!', 'Вы записаны. Записей всего: ' + newBookings.length);
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось сохранить');
      console.log('ОШИБКА', e);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{section.title}</Text>
        <Text style={styles.sport}>{section.sport}</Text>
      </View>
      <View style={styles.infoBlock}>
        <View style={styles.infoRow}><Ionicons name="location" size={20} color="#007AFF" /><Text style={styles.infoText}>{section.address}</Text></View>
        <View style={styles.infoRow}><Ionicons name="cash" size={20} color="#2ecc71" /><Text style={styles.infoText}>{section.price} ₽ / занятие</Text></View>
        <View style={styles.infoRow}><Ionicons name="person" size={20} color="#f39c12" /><Text style={styles.infoText}>{section.trainer}</Text></View>
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Записаться на пробное" onPress={handleBooking} color="#4CAF50" />
        <View style={{ height: 10 }} />
        <Button title="Купить абонемент" onPress={() => setPaymentModalVisible(true)} color="#f39c12" />
      </View>

      <Modal visible={isPaymentModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Оплата</Text>
            <Button title="Карта" onPress={() => setPaymentModalVisible(false)} />
            <Button title="Отмена" color="red" onPress={() => setPaymentModalVisible(false)} />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 24, fontWeight: 'bold' },
  sport: { fontSize: 16, color: '#666', marginTop: 5 },
  infoBlock: { padding: 20, gap: 15 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  infoText: { fontSize: 16, color: '#333', flex: 1 },
  buttonContainer: { padding: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
});
