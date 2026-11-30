import React, { useState } from 'react';
import { View, Text, StyleSheet, Button, ScrollView, Alert, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SectionDetailScreen({ route }: any) {
  const { section } = route.params;
  const [isPaymentModalVisible, setPaymentModalVisible] = useState(false);
  const [isProcessing, setProcessing] = useState(false);

  const handleBooking = async () => {
    const existing = await AsyncStorage.getItem('@bookings');
    const bookings = existing ? JSON.parse(existing) : [];
    if (bookings.find((b: any) => b.id === section.id)) {
      Alert.alert('Вы уже записаны', 'Вы уже записывались на эту секцию');
      return;
    }
    const newBookings = [...bookings, { ...section, date: new Date().toLocaleString() }];
    await AsyncStorage.setItem('@bookings', JSON.stringify(newBookings));
    Alert.alert('Успех!', 'Вы записаны на пробное занятие в "' + section.title + '"');
  };

  const handlePayment = async (method: string) => {
    setProcessing(true);
    const totalPrice = section.price * 4;

    setTimeout(async () => {
      setProcessing(false);
      
      // Обработка ошибки: если сумма больше 15000, выдаем ошибку
      if (totalPrice > 15000) {
        setPaymentModalVisible(false);
        Alert.alert(
          'Ошибка оплаты', 
          'Недостаточно средств на карте. Лимит: 15 000 ₽. Пожалуйста, выберите другой способ оплаты или уменьшите сумму.'
        );
        return;
      }

      // Успешная оплата
      const existing = await AsyncStorage.getItem('@subscriptions');
      const subscriptions = existing ? JSON.parse(existing) : [];
      const newSubs = [...subscriptions, section];
      await AsyncStorage.setItem('@subscriptions', JSON.stringify(newSubs));
      setPaymentModalVisible(false);
      Alert.alert('Успех! 🎉', 'Абонемент оплачен: ' + method);
    }, 2000);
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
        <View style={styles.infoRow}><Ionicons name="calendar" size={20} color="#9b59b6" /><Text style={styles.infoText}>{section.schedule}</Text></View>
      </View>
      <View style={styles.descriptionBlock}>
        <Text style={styles.descriptionTitle}>Описание</Text>
        <Text style={styles.description}>{section.description}</Text>
      </View>
      <View style={styles.buttonContainer}>
        <Button title="Записаться на пробное" onPress={handleBooking} color="#4CAF50" />
        <View style={{ height: 10 }} />
        <Button title="Купить абонемент (4 занятия)" onPress={() => setPaymentModalVisible(true)} color="#f39c12" />
      </View>

      <Modal visible={isPaymentModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Оплата абонемента</Text>
            <Text style={styles.modalPrice}>{(section.price * 4).toLocaleString()} ₽</Text>
            {isProcessing ? (
              <Text style={styles.processing}>Обработка платежа...</Text>
            ) : (
              <>
                <TouchableOpacity style={styles.payBtn} onPress={() => handlePayment('Банковская карта')}>
                  <Text style={styles.payBtnText}>💳 Банковская карта</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.payBtn} onPress={() => handlePayment('Apple Pay')}>
                  <Text style={styles.payBtnText}> Apple Pay</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setPaymentModalVisible(false)}>
                  <Text style={styles.cancelText}>Отмена</Text>
                </TouchableOpacity>
              </>
            )}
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
  descriptionBlock: { padding: 20, borderTopWidth: 1, borderTopColor: '#eee' },
  descriptionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  description: { fontSize: 14, color: '#666', lineHeight: 22 },
  buttonContainer: { padding: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  modalPrice: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', color: '#f39c12', marginBottom: 20 },
  payBtn: { backgroundColor: '#f0f0f0', padding: 15, borderRadius: 10, marginBottom: 10 },
  payBtnText: { fontSize: 16 },
  cancelBtn: { padding: 15, alignItems: 'center' },
  cancelText: { color: 'red', fontSize: 16 },
  processing: { textAlign: 'center', fontSize: 16, marginTop: 20 }
});
