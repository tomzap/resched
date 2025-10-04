import { SectionList, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const listHeader = () => (
  <View>
    <ThemedView style={styles.titleContainer}>
      <ThemedText type="title">Schedule</ThemedText>
    </ThemedView>
  </View>
);

export default function ScheduleScreen() {
  return (
    <SectionList
      sections={[
        {
          title: 'Today',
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
      renderItem={({ item }) => <Text style={styles.item}>{item}</Text>}
    />
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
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

});
