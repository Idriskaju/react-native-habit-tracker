import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { HabitCategory } from '../types/Habit';

export type HabitCategoryFilter =
  | 'All'
  | HabitCategory;

interface CategoryOption {
  label: HabitCategoryFilter;
  icon: keyof typeof Ionicons.glyphMap;
}

interface CategoryFilterProps {
  selectedCategory: HabitCategoryFilter;
  onSelectCategory: (
    category: HabitCategoryFilter
  ) => void;
}

const categoryOptions: CategoryOption[] = [
  {
    label: 'All',
    icon: 'apps-outline',
  },
  {
    label: 'Health',
    icon: 'water-outline',
  },
  {
    label: 'Fitness',
    icon: 'fitness-outline',
  },
  {
    label: 'Learning',
    icon: 'book-outline',
  },
  {
    label: 'Wellness',
    icon: 'leaf-outline',
  },
  {
    label: 'Productivity',
    icon: 'briefcase-outline',
  },
  {
    label: 'Other',
    icon: 'sparkles-outline',
  },
];

export default function CategoryFilter({
  selectedCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categoryOptions.map((option) => {
          const isSelected =
            selectedCategory === option.label;

          return (
            <Pressable
              key={option.label}
              accessibilityRole="button"
              accessibilityState={{
                selected: isSelected,
              }}
              onPress={() =>
                onSelectCategory(option.label)
              }
              style={({ pressed }) => [
                styles.filterButton,
                isSelected &&
                  styles.filterButtonSelected,
                pressed && styles.filterButtonPressed,
              ]}
            >
              <Ionicons
                name={option.icon}
                size={17}
                color={
                  isSelected
                    ? '#FFFFFF'
                    : '#94A3B8'
                }
              />

              <Text
                style={[
                  styles.filterText,
                  isSelected &&
                    styles.filterTextSelected,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 13,
  },
  scrollContent: {
    paddingRight: 20,
  },
  filterButton: {
    minHeight: 42,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    marginRight: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterButtonSelected: {
    backgroundColor: '#7C3AED',
    borderColor: '#8B5CF6',
  },
  filterText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 7,
  },
  filterTextSelected: {
    color: '#FFFFFF',
  },
  filterButtonPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },
});