import { SectionList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Database, ScheduleEntity } from '@/lib/database';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';


const mainColor = "#e47914ff";

export default function ScheduleScreen() {
  const sqlite = useSQLiteContext();
  const db = useMemo(() => new Database(sqlite), [sqlite]);   // stable DB instance
  const [items, setItems] = useState<ScheduleEntity[]>([]);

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

  const ScheduleHeader = () => (
    <View>
      <AntDesign
        name='clock-circle'
        size={250}
        color={mainColor}
        style={styles.headerImage} />
      <View style={styles.titleContainer}>
        <ThemedText type="title">Schedule</ThemedText>
      </View>
    </View>
  );

  const ScheduleItem = ({ schedule }: { schedule: ScheduleEntity }) => (
    <View style={styles.itemRow}>
      <Text style={styles.item}>{schedule.name}</Text>
      <View style={{ flex: 1 }} />
      <TouchableOpacity
        style={styles.button}
        onPress={() => { }}
      >
        <MaterialIcons name="schedule" size={32} color={mainColor} />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.button}
        onPress={() => { }}
      >
        <MaterialIcons name="done" size={32} color="green" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.stepContainer}>
      <SectionList
        sections={[{ title: "Today", data: items }]}
        ListHeaderComponent={ScheduleHeader}
        keyExtractor={(item, index) => item.id.toString()}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.header}>{title}</Text>
        )}
        renderItem={({ item }) => <ScheduleItem schedule={item} />}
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
