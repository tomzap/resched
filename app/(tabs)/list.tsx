import { Image } from 'expo-image';
import React, { useState } from 'react';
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
import { SQLiteProvider } from 'expo-sqlite';

//#region handlers

//#endregion handlers

//@region components

export default function ListScreen() {
  const [items, setItems] = useState<ItemEntity[]>([]);
  var db : Database;

  const refetchItems = async () => {
    const allItems = await db.getItemsAsync();
    setItems(allItems);
  }

  const addItemToSection = (sectionIndex = 0) => {
    console.log(`Adding item to section ${sectionIndex}`);
    const newItem = { id: items.length + 1, name: `New Item ${items.length + 1}` };
    db.addItemAsync(newItem)
    refetchItems();
  }


  const listHeader = () => (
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

  return (
    <SQLiteProvider
      databaseName="resched.db"
      onInit={async (dbs) => {
        db = new Database(dbs);
      }}
    >
      <SectionList
        sections={[{ title: "Songs", data: items }]}
        ListHeaderComponent={listHeader}
        ListFooterComponent={ListFooter}
        keyExtractor={(item, index) => item.id.toString()}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.header}>{title}</Text>
        )}
        renderItem={({ item }) => <Text style={styles.item}>{item.name}</Text>}
      />
    </SQLiteProvider>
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
});
