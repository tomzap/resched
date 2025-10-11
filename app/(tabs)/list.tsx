import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import ModalNewItemScreen from '@/components/modal-new-item';
import { ThemedText } from '@/components/themed-text';
import { Database, ItemEntity } from '@/lib/database';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useSQLiteContext } from 'expo-sqlite';

const mainBlue = "#1656a8ff";

export default function ListScreen() {
  const sqlite = useSQLiteContext();
  const db = useMemo(() => new Database(sqlite), [sqlite]);   // stable DB instance
  const [items, setItems] = useState<ItemEntity[]>([]);
  const [modalNewItemVisible, setModalNewItemVisible] = useState(false);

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
    console.log("Refreshing items started");
    const allItems = await db.getItemsAsync();
    setItems(allItems);
    console.log("Items refreshed");
  }

  const addItemToSection = async (name: string, sectionIndex = 0) => {
    console.log(`Adding item to section ${sectionIndex}`);
    await db.addItemAsync(name)
    console.log("Item saved");
    refetchItems();
  }


  const ListHeader = () => (
    <View>
      <MaterialIcons
        name='list-alt'
        size={250}
        color={mainBlue}
        style={styles.headerImage} />
      <View style={styles.titleContainer}>
        <ThemedText type="title">Items</ThemedText>
      </View>
    </View>
  );

  const router = useRouter();

  const addNewItem = () => {
    setModalNewItemVisible(true);
  }

  const ListFooter = () => (
    <TouchableOpacity style={styles.button} onPress={addNewItem}>
      <Text style={styles.buttonText}>Add new</Text>
    </TouchableOpacity>
  );

  const ListItem = ({ item }: { item: ItemEntity }) => {
    async function handleSchedule(id: number): Promise<void> {
      const schedule = {
        id: id,
        date: new Date(),
        interval: 1
      }
      console.log(`Adding schedule`)
      await db.addScheduleAsync(schedule);
    }

    async function handleDelete(id: number): Promise<void> {
      await db.deleteItemAsync(id);
      refetchItems();
    }

    return (
      <View style={styles.itemRow}>
        <Text style={styles.item}>{item.name}</Text>
        <View style={{ flex: 1 }} />
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleSchedule(item.id)}
        >
          <MaterialIcons name="schedule" size={32} color={mainBlue} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id)}
        >
          <MaterialIcons name="highlight-remove" size={32} color="red" />
        </TouchableOpacity>
      </View>
    );
  }


  return (
    <View style={styles.stepContainer}>
      <SectionList
        sections={[{ title: "To Do", data: items }]}
        ListHeaderComponent={ListHeader}
        ListFooterComponent={ListFooter}
        keyExtractor={(item, index) => item.id.toString()}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.header}>{title}</Text>
        )}
        renderItem={({ item }) => <ListItem item={item} />}
      />
      {/* New Item modal box appears when new item is added*/}
      <ModalNewItemScreen
        visible={modalNewItemVisible}
        onClose={() => setModalNewItemVisible(false)}
        onSubmit={(name) => addItemToSection(name)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    color: mainBlue,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 4
  },
  stepContainer: {
    gap: 4,
    marginBottom: 8,
  },
  headerImage: {
    height: 178,
    width: '100%',
    bottom: 0,
    left: 0,
    marginVertical: 12,
    position: 'relative',
  },
  item: {
    textAlign: 'left',
    padding: 10,
    fontSize: 18,
    height: 40,
  },
  header: {
    padding: 10,
    fontSize: 24,
    height: 50,
  },
  button: {
    backgroundColor: mainBlue,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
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
