import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const WEEK_DAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const SHORT_DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export default function ScheduleScreen({ route }: any) {
  const { section } = route.params;
  const [selectedDay, setSelectedDay] = useState(new Date().getDay() === 0 ? 6 : new Date().getDay() - 1);

  const daySchedule = section.weeklySchedule.filter((item: any) => item.day === WEEK_DAYS[selectedDay]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{section.title}</Text>
      <Text style={styles.subtitle}>Расписание на неделю</Text>

      <View style={styles.calendarRow}>
        {SHORT_DAYS.map((day, index) => (
          <TouchableOpacity 
            key={day} 
            style={[styles.dayBtn, selectedDay === index && styles.dayBtnActive]}
            onPress={() => setSelectedDay(index)}
          >
            <Text style={[styles.dayText, selectedDay === index && styles.dayTextActive]}>{day}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.selectedDayTitle}>{WEEK_DAYS[selectedDay]}</Text>

      <ScrollView style={styles.scheduleList}>
        {daySchedule.length === 0 ? (
          <Text style={styles.empty}>В этот день тренировок нет</Text>
        ) : (
          daySchedule.map((item: any, index: number) => (
            <View key={index} style={styles.classCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="time-outline" size={24} color="#007AFF" />
                <View>
                  <Text style={styles.classTime}>{item.time}</Text>
                  <Text style={styles.className}>Тренировка</Text>
                </View>
              </View>
              <Text style={styles.classTrainer}>{section.trainer}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 5 },
  subtitle: { fontSize: 16, color: 'gray', marginBottom: 20 },
  calendarRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  dayBtn: { alignItems: 'center', paddingVertical: 10, paddingHorizontal: 8, borderRadius: 12, backgroundColor: '#fff', flex: 1, marginHorizontal: 2 },
  dayBtnActive: { backgroundColor: '#007AFF' },
  dayText: { fontSize: 14, fontWeight: '600', color: '#333' },
  dayTextActive: { color: '#fff' },
  selectedDayTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  scheduleList: { flex: 1 },
  classCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 1 },
  classTime: { fontSize: 18, fontWeight: 'bold', color: '#007AFF' },
  className: { fontSize: 14, color: '#666' },
  classTrainer: { fontSize: 14, color: 'gray' },
  empty: { textAlign: 'center', color: 'gray', marginTop: 20 }
});
