import { Image } from 'expo-image';
import React, { useEffect, useMemo, useState } from 'react';
import {
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Database, ItemEntity } from '@/lib/database';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useSQLiteContext } from 'expo-sqlite';

export default function ListScreen() {
  const sqlite = useSQLiteContext();
  const db = useMemo(() => new Database(sqlite), [sqlite]);   // stable DB instance
  const [items, setItems] = useState<ItemEntity[]>([]);

  // Load data when screen is mounted
  useEffect(() => {
      try {
        refetchItems();
      } catch (error) {
        console.error('Failed to load items:', error);
      }    
  }, [db]);   // runs once after mount

  const refetchItems = async () => {
    const allItems = await db.getItemsAsync();
    setItems(allItems);
  }

  const addItemToSection = (sectionIndex = 0) => {
    console.log(`Adding item to section ${sectionIndex}`);
    const newItem = { name: `New Item ${items.length + 1}` };
    db.addItemAsync(newItem.name)
    refetchItems();
  }


  const ListHeader = () => (
    <View>
      <Image
        source={require('@/assets/images/partial-react-logo.png')}
        style={styles.headerImage}
      />
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">List of Things</ThemedText>
      </ThemedView>
    </View>
  );

  const ListFooter = () => (
    <TouchableOpacity style={styles.button} onPress={() => addItemToSection(0)}>
      <Text style={styles.buttonText}>Add new</Text>
    </TouchableOpacity>
  );

  const ListItem = ({ item }: { item: ItemEntity }) => {
    function handleSchedule(id: number): void {
      throw new Error('Function not implemented.');
    }

    function handleDelete(id: number): void {
      db.deleteItemAsync(id);
      refetchItems();
    }

    return (
      <View style={styles.itemRow}>
        <Text style={styles.item}>{item.name}</Text>
        <View style={{ flex: 1 }}/> 
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleSchedule(item.id)}
        >
          <MaterialIcons name="schedule" size={32} color="black"/>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id)}
        >
          <MaterialIcons name="highlight-remove" size={32} color="red"/>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    
      <SectionList
        sections={[{ title: "Songs", data: items }]}
        ListHeaderComponent={ListHeader}
        ListFooterComponent={ListFooter}
        keyExtractor={(item, index) => item.id.toString()}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.header}>{title}</Text>
        )}
        renderItem={({ item }) => <ListItem item={item} />}
      />
    
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 4,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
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
    backgroundColor: '#007bff',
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
