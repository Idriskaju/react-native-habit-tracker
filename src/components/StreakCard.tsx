import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

interface StreakCardProps {
  streak: number;
  completedToday: number;
  totalToday: number;
}

export default function StreakCard({
  streak,
  completedToday,
  totalToday,
}: StreakCardProps) {
  const allCompleted =
    totalToday > 0 && completedToday === totalToday;

  return (
    <View style={styles.card}>
      <View style={styles.iconContainer}>
        <Ionicons name="flame" size={26} color="#FB923C" />
      </View>

      <View style={styles.content}>
        <Text style={styles.value}>
          {streak} day{streak === 1 ? '' : 's'}
        </Text>

        <Text style={styles.label}>CURRENT STREAK</Text>
      </View>

      <View style={styles.statusContainer}>
        <Ionicons
          name={
            allCompleted
              ? 'checkmark-circle'
              : 'trending-up'
          }
          size={18}
          color={allCompleted ? '#22C55E' : '#A78BFA'}
        />

        <Text style={styles.statusText}>
          {allCompleted ? 'Goal reached' : 'Keep going'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    borderRadius: 18,
    padding: 16,
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: 'rgba(251, 146, 60, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    marginLeft: 13,
  },
  value: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '800',
  },
  label: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginTop: 3,
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusText: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
});