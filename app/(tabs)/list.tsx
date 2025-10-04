import { Image } from 'expo-image';
import { SectionList, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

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

export default function ListScreen() {
  return (
      <SectionList
        sections={[
          {
            title: 'Songs',
            data: [
              'For Elise',
              'Especially For You',
              'Bridge Over Troubled Water',
              'Ada Plays',
              'La Ci Darem La Mano',
              'Entertainer',
              'Arpeggio in C',
              'Chords & Scales Accending in C',
            ],
          },
        ]}
        ListHeaderComponent={listHeader}
        keyExtractor={(item, index) => item + index}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.header}>{title}</Text>
        )}
        renderItem={({ item }) => <Text style={styles.item}>{item}</Text>}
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
    padding: 10,
    fontSize: 18,
    height: 40,
  },
  header: {
    padding: 10,
    fontSize: 24,
    height: 50,
  },
});
