import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Habit } from '../types/Habit';

interface HabitCardProps {
  habit: Habit;
  onToggle: (habitId: number) => void;
  onEdit: (habitId: number) => void;
}

const categoryIcons: Record<
  Habit['category'],
  keyof typeof Ionicons.glyphMap
> = {
  Health: 'water-outline',
  Fitness: 'fitness-outline',
  Learning: 'book-outline',
  Wellness: 'leaf-outline',
  Productivity: 'checkmark-done-outline',
  Other: 'sparkles-outline',
};

export default function HabitCard({
  habit,
  onToggle,
  onEdit,
}: HabitCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        habit.isCompleted && styles.completedCard,
        pressed && styles.pressed,
      ]}
      onPress={() => onEdit(habit.id)}
    >
      <View
        style={[
          styles.iconContainer,
          { backgroundColor: `${habit.color}20` },
        ]}
      >
        <Ionicons
          name={categoryIcons[habit.category]}
          size={24}
          color={habit.color}
        />
      </View>

      <View style={styles.details}>
        <Text
          numberOfLines={1}
          style={[
            styles.title,
            habit.isCompleted && styles.completedText,
          ]}
        >
          {habit.title}
        </Text>

        <Text style={styles.meta}>
          {habit.category} · {habit.frequency}
        </Text>

        {!!habit.description && (
          <Text numberOfLines={1} style={styles.description}>
            {habit.description}
          </Text>
        )}
      </View>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={`Mark ${habit.title} as ${
          habit.isCompleted ? 'incomplete' : 'complete'
        }`}
        accessibilityState={{
          checked: habit.isCompleted,
        }}
        hitSlop={10}
        onPress={(event) => {
          event.stopPropagation();
          onToggle(habit.id);
        }}
        style={[
          styles.checkButton,
          habit.isCompleted && styles.checkedButton,
        ]}
      >
        {habit.isCompleted && (
          <Ionicons
            name="checkmark"
            size={20}
            color="#FFFFFF"
          />
        )}
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 94,
    backgroundColor: '#1E293B',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  completedCard: {
    opacity: 0.72,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    marginHorizontal: 14,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '700',
  },
  completedText: {
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  meta: {
    color: '#A78BFA',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 5,
  },
  description: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 4,
  },
  checkButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#64748B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkedButton: {
    backgroundColor: '#22C55E',
    borderColor: '#22C55E',
  },
});