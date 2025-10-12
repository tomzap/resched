import { SectionList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import IntervalModal from '@/components/modal-interval';
import { ThemedText } from '@/components/themed-text';
import { Database, ScheduleEntity } from '@/lib/database';
import { reschedule } from '@/lib/helpers';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';


const mainColor = "#e47914ff";

export default function ScheduleScreen() {
  const sqlite = useSQLiteContext();
  const db = useMemo(() => new Database(sqlite), [sqlite]);   // stable DB instance
  const [items, setItems] = useState<ScheduleEntity[]>([]);
  const [intervalModalVisible, setIntervalModalVisible] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleEntity | null>(null);


  // Load data when screen is mounted
  useEffect(() => {
    try {
      refetchItems();
    } catch (error) {
      console.error('Failed to load items:', error);
    }
  }, [db]);   // runs once after mount

  useFocusEffect(
    useCallback(() => {
      refetchItems();
    }, [])
  );

  const refetchItems = async () => {
    console.log("Refreshing schedule started");
    const allItems = await db.getScheduleAsync();
    setItems(allItems);
    console.log("Schedule refreshed");
  }

  const handleDone = async (schedule: ScheduleEntity) => {
    schedule.date = reschedule(schedule);
    await db.updateScheduleAsync(schedule);
    refetchItems();
  }

  const ScheduleHeader = () => (
    <View>
      <MaterialIcons
        name='schedule'
        size={250}
        color={mainColor}
        style={styles.headerImage} />
      <View style={styles.titleContainer}>
        <ThemedText type="title">Schedule</ThemedText>
      </View>
    </View>
  );

  const ScheduleItem = ({ schedule }: { schedule: ScheduleEntity }) => {
    return (
      <View style={styles.itemRow}>
        <Text style={styles.item}>{schedule.name} (+{schedule.interval})</Text>
        <View style={{ flex: 1 }} />
        <TouchableOpacity
          style={styles.button}
          onPress={() => handleDone(schedule)}
          onLongPress={() => handleChangeInterval(schedule)}
        >
          <MaterialIcons name="schedule" size={32} color={mainColor} />
        </TouchableOpacity>
      </View>
    );
  };

  const isToday = (date: Date): boolean => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  }

  const handleChangeInterval = (schedule: ScheduleEntity) => {
    setSelectedSchedule(schedule);
    setIntervalModalVisible(true);
  }

  const handleSaveItervalChange = async (schedule: ScheduleEntity) => {
    await db.updateScheduleAsync(schedule);
    refetchItems();
  }

  const createSections = () => {
    let sections: Array<{ title: string, data: ScheduleEntity[] }> = [];
    for (var item of items) {
      if (item.done === 0) {
        const sectionTitle = isToday(item.date) ? "Today" : item.date.toDateString();
        const section = sections.find(e => { return e.title === sectionTitle });
        if (section === undefined) {
          sections.push({ title: sectionTitle, data: [item] });
        } else {
          section.data.push(item);
        }
      }
      // Sort sections by date
      sections.sort((s1, s2) => {
        let d1 = s1.data[0].date;
        let d2 = s2.data[0].date;
        return d1.getDate() - d2.getDate();
      })
    }
    return sections;
  }

  return (
    <View style={styles.stepContainer}>
      <SectionList
        sections={createSections()}
        ListHeaderComponent={ScheduleHeader}
        keyExtractor={(item, index) => item.id.toString()}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.header}>{title}</Text>
        )}
        renderItem={({ item }) => <ScheduleItem schedule={item} />}
      />
      <IntervalModal
        visible={intervalModalVisible}
        schedule={selectedSchedule}
        onClose={() => setIntervalModalVisible(false)}
        onSubmit={(schedule) => handleSaveItervalChange(schedule)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 10,
    fontSize: 24,
    height: 50,
  },
  headerImage: {
    color: mainColor,
    height: 178,
    width: '100%',
    bottom: 0,
    left: 0,
    marginVertical: 12,
    position: 'relative',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  stepContainer: {
    gap: 4,
    marginBottom: 8,
  },
  item: {
    padding: 10,
    fontSize: 18,
    height: 40,
  },
  button: {
    paddingVertical: 4,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 8,
    width: 60,
  },
  itemRow: {
    borderColor: 'lightgray',
    borderWidth: 1,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    flexDirection: 'row',          // horizontal layout
    justifyContent: 'flex-end', // pushes text left, button right
    alignItems: 'center',          // aligns vertically
  },
  flex: {
    flex: 1 // takes up remaining space, spacer to push buttons right
  },
});
