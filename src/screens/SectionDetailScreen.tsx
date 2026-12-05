import React, { useState } from 'react';
import { View, Text, StyleSheet, Button, ScrollView, Alert, Modal, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

export default function SectionDetailScreen({ route, navigation }: any) {
  const { section } = route.params;
  const [reviews, setReviews] = useState(section.reviews || []);
  const [newReview, setNewReview] = useState('');
  const [rating, setRating] = useState(5);
  const [isPaymentModalVisible, setPaymentModalVisible] = useState(false);
  const [isProcessing, setProcessing] = useState(false);

  const handleBooking = async () => {
    const existing = await AsyncStorage.getItem('@bookings');
    const bookings = existing ? JSON.parse(existing) : [];
    if (bookings.find((b: any) => b.id === section.id)) { Alert.alert('Вы уже записаны', 'Вы уже записывались на эту секцию'); return; }
    const newBookings = [...bookings, { ...section, date: new Date().toLocaleString() }];
    await AsyncStorage.setItem('@bookings', JSON.stringify(newBookings));
    Alert.alert('Успех!', 'Вы записаны на пробное занятие в "' + section.title + '"');
  };

  const handleReminder = async () => {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Ошибка', 'Разрешите уведомления'); return; }
    
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Скоро тренировка! 🏋️', body: 'Через час: ' + section.title },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5 },
    });
    
    Alert.alert('Готово', 'Напоминание установлено (через 5 сек)');
  };

  const handlePayment = async (method: string) => {
    setProcessing(true);
    const totalPrice = section.price * 4;
    setTimeout(async () => {
      setProcessing(false);
      if (totalPrice > 15000) {
        setPaymentModalVisible(false);
        Alert.alert('Ошибка оплаты', 'Недостаточно средств. Лимит: 15 000 ₽');
        return;
      }
      const existing = await AsyncStorage.getItem('@subscriptions');
      const subscriptions = existing ? JSON.parse(existing) : [];
      await AsyncStorage.setItem('@subscriptions', JSON.stringify([...subscriptions, section]));
      setPaymentModalVisible(false);
      Alert.alert('Успех! 🎉', 'Абонемент оплачен: ' + method);
    }, 2000);
  };

  const addReview = () => {
    if (!newReview.trim()) return;
    const review = { id: Date.now().toString(), author: 'Вы', text: newReview, rating };
    setReviews([review, ...reviews]);
    setNewReview('');
    setRating(5);
  };

  const getRatingText = () => {
    if (rating === 5) return 'Отлично! 😍';
    if (rating === 4) return 'Хорошо! 😊';
    if (rating === 3) return 'Нормально 😐';
    if (rating === 2) return 'Плохо ☹️';
    return 'Ужасно 🤬';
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

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Schedule', { section })}>
          <Ionicons name="calendar-outline" size={18} color="#007AFF" />
          <Text style={styles.actionText}>Расписание</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={handleReminder}>
          <Ionicons name="notifications-outline" size={18} color="#007AFF" />
          <Text style={styles.actionText}>Напомнить</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Записаться на пробное" onPress={handleBooking} color="#4CAF50" />
        <View style={{ height: 10 }} />
        <Button title="Купить абонемент" onPress={() => setPaymentModalVisible(true)} color="#f39c12" />
      </View>

      <Text style={styles.sectionHeader}>Отзывы</Text>
      <View style={styles.addReviewBox}>
        <TextInput style={styles.input} placeholder="Оставьте отзыв..." value={newReview} onChangeText={setNewReview} />
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Text style={{ fontSize: 30, color: star <= rating ? '#f39c12' : '#ccc' }}>★</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.ratingText}>{getRatingText()}</Text>
        <Button title="Отправить" onPress={addReview} />
      </View>

      {reviews.map((rev: any) => (
        <View key={rev.id} style={styles.reviewCard}>
          <Text style={styles.reviewAuthor}>{rev.author} ⭐ {rev.rating}</Text>
          <Text style={styles.reviewText}>{rev.text}</Text>
        </View>
      ))}

      <Modal visible={isPaymentModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Оплата абонемента</Text>
            <Text style={styles.modalPrice}>{(section.price * 4).toLocaleString()} ₽</Text>
            {isProcessing ? <Text style={styles.processing}>Обработка платежа...</Text> : (
              <>
                <TouchableOpacity style={styles.payBtn} onPress={() => handlePayment('Карта')}><Text style={styles.payBtnText}>💳 Банковская карта</Text></TouchableOpacity>
                <TouchableOpacity style={styles.payBtn} onPress={() => handlePayment('Apple Pay')}><Text style={styles.payBtnText}> Apple Pay</Text></TouchableOpacity>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setPaymentModalVisible(false)}><Text style={styles.cancelText}>Отмена</Text></TouchableOpacity>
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
  actionRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 10 },
  actionBtn: { flex: 1, flexDirection: 'row', gap: 5, borderWidth: 1, borderColor: '#007AFF', padding: 10, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  actionText: { color: '#007AFF', fontWeight: 'bold' },
  buttonContainer: { padding: 20 },
  sectionHeader: { fontSize: 20, fontWeight: 'bold', marginTop: 20, marginHorizontal: 20 },
  addReviewBox: { padding: 20, gap: 10 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10 },
  starsRow: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  ratingText: { textAlign: 'center', fontSize: 16, fontWeight: '600' },
  reviewCard: { backgroundColor: '#f9f9f9', padding: 15, borderRadius: 8, marginHorizontal: 20, marginBottom: 10 },
  reviewAuthor: { fontWeight: 'bold', marginBottom: 5 },
  reviewText: { color: '#333' },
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
