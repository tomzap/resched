import { ScheduleEntity } from '@/lib/database';
import { reschedule } from '@/lib/helpers';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface IntervalModalProps {
  visible: boolean;
  schedule: ScheduleEntity | null;
  onClose: () => void;
  onSubmit: (schedule: ScheduleEntity) => void;
}

export default function IntervalModal({ visible, schedule, onClose, onSubmit }: IntervalModalProps) {
  const [selectedNumber, setSelectedNumber] = useState('1');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const getInterval = (value? : string) => {
    const v = value !== undefined ? value : selectedNumber;
    let x = parseInt(v);
    if (Number.isNaN(x)) {
      x = 1;
    }
    return x;
  }

  const handleChangeDate = (_: any, date?: Date) => {
    setShowDatePicker(false);
    if (date) {
      setSelectedDate(date);
    }
  };

  const handleSave = () => {
    if (schedule !== null) {
      let newSchedule = { ...schedule };
      newSchedule.interval = getInterval();
      newSchedule.date = selectedDate;
      onSubmit(newSchedule);
    } else {
      console.log("Select item first")
    }
    onClose();
  }

  const handleChangeInterval = (text: string) => {
    const numericValue = text.replace(/[^0-9]/g, '');
    setSelectedNumber(numericValue);

    // change expected next date
    const interval = getInterval(numericValue);
    if (schedule !== null) {
      setSelectedDate(reschedule({date: schedule.date, interval}));
    } else {
      setSelectedDate(reschedule({date: new Date(), interval}));
    }
  }

  return (
    <View style={styles.container}>
      <Modal
        visible={visible}
        transparent
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Change repeat interval</Text>
            <View style={styles.pickerRow}>
              <Text style={styles.label}>Every </Text>
              <TextInput
                inputMode='numeric'
                keyboardType='numeric'
                style={styles.input}
                value={selectedNumber}
                maxLength={3}
                onChangeText={handleChangeInterval}
                onSubmitEditing={handleSave}
              />
              <Text id="day-text" style={styles.label}> day</Text>
            </View>
            <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
              <Text style={styles.dateText}>
                {`Next repeat date: ${selectedDate.toDateString()}`}
              </Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="default"
                onChange={handleChangeDate}
              />
            )}

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalBox: {
    margin: 20,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
  },
  modalTitle: {
    fontSize: 18,
    marginBottom: 10,
  },
  container: {
    padding: 20,
  },
  dateButton: {
    padding: 12,
    borderRadius: 8,
    borderColor: '#000',
    gap: 10
  },
  dateText: {
    color: '#000',
    fontSize: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelButton: {
    backgroundColor: '#888',
    padding: 10,
    borderRadius: 5,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    padding: 10,
    borderRadius: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  pickerRow: {
    flexDirection: 'row',         // makes children appear in a row
    alignItems: 'center',         // vertically center them
    justifyContent: 'flex-start', // align items at the start
    paddingHorizontal: 10,
    marginVertical: 10,
  },
  label: {
    marginRight: 8,
    fontSize: 16,
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    padding: 0,
    borderRadius: 0,
    marginBottom: 3,
    minWidth: 100
  },

});
