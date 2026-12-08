import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RootStackParamList } from '../navigation/navigationTypes';
import { getAllHabits } from '../services/HabitService';
import {
  Habit,
  HabitCategory,
} from '../types/Habit';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'Statistics'
>;

interface CategoryStatistic {
  category: HabitCategory;
  total: number;
  completed: number;
  percentage: number;
  icon: keyof typeof Ionicons.glyphMap;
  colour: string;
}

const categoryConfiguration: Record<
  HabitCategory,
  {
    icon: keyof typeof Ionicons.glyphMap;
    colour: string;
  }
> = {
  Health: {
    icon: 'water-outline',
    colour: '#3B82F6',
  },
  Fitness: {
    icon: 'fitness-outline',
    colour: '#22C55E',
  },
  Learning: {
    icon: 'book-outline',
    colour: '#8B5CF6',
  },
  Wellness: {
    icon: 'leaf-outline',
    colour: '#F97316',
  },
  Productivity: {
    icon: 'briefcase-outline',
    colour: '#06B6D4',
  },
  Other: {
    icon: 'sparkles-outline',
    colour: '#EC4899',
  },
};

export default function StatisticsScreen({
  navigation,
}: Props) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadStatistics = useCallback(async () => {
  setIsLoading(true);

  try {
    setErrorMessage('');

    const savedHabits = await getAllHabits();
    setHabits(savedHabits);
  } catch (error) {
    console.error('Unable to load statistics:', error);

    setErrorMessage(
      'Your statistics could not be loaded.'
    );
  } finally {
    setIsLoading(false);
  }
}, []);

  useFocusEffect(
    useCallback(() => {
      loadStatistics();
    }, [loadStatistics])
  );

  const statistics = useMemo(() => {
    const total = habits.length;

    const completed = habits.filter(
      (habit) => habit.isCompleted
    ).length;

    const pending = total - completed;

    const completionPercentage =
      total === 0
        ? 0
        : Math.round((completed / total) * 100);

    const daily = habits.filter(
      (habit) => habit.frequency === 'Daily'
    ).length;

    const weekly = habits.filter(
      (habit) => habit.frequency === 'Weekly'
    ).length;

    return {
      total,
      completed,
      pending,
      completionPercentage,
      daily,
      weekly,
    };
  }, [habits]);

  const categoryStatistics =
    useMemo<CategoryStatistic[]>(() => {
      return (
        Object.keys(
          categoryConfiguration
        ) as HabitCategory[]
      )
        .map((category) => {
          const categoryHabits = habits.filter(
            (habit) => habit.category === category
          );

          const total = categoryHabits.length;

          const completed = categoryHabits.filter(
            (habit) => habit.isCompleted
          ).length;

          const percentage =
            total === 0
              ? 0
              : Math.round(
                  (completed / total) * 100
                );

          return {
            category,
            total,
            completed,
            percentage,
            icon:
              categoryConfiguration[category].icon,
            colour:
              categoryConfiguration[category].colour,
          };
        })
        .filter((item) => item.total > 0);
    }, [habits]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#8B5CF6"
        />

        <Text style={styles.loadingText}>
          Calculating your progress...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={styles.safeArea}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Return to dashboard"
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color="#F8FAFC"
            />
          </Pressable>

          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>
              Your statistics
            </Text>

            <Text style={styles.headerSubtitle}>
              See how your habits are progressing.
            </Text>
          </View>
        </View>

        {!!errorMessage && (
          <View style={styles.errorContainer}>
            <Ionicons
              name="alert-circle-outline"
              size={20}
              color="#FCA5A5"
            />

            <Text style={styles.errorText}>
              {errorMessage}
            </Text>
          </View>
        )}

        {statistics.total === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="bar-chart-outline"
                size={42}
                color="#A78BFA"
              />
            </View>

            <Text style={styles.emptyTitle}>
              No statistics yet
            </Text>

            <Text style={styles.emptyDescription}>
              Create and complete habits to start building
              your progress report.
            </Text>

            <Pressable
              onPress={() =>
                navigation.navigate('AddHabit')
              }
              style={({ pressed }) => [
                styles.addHabitButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Ionicons
                name="add"
                size={21}
                color="#FFFFFF"
              />

              <Text style={styles.addHabitButtonText}>
                Add a habit
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.overviewCard}>
              <View style={styles.overviewGlow} />

              <Text style={styles.overviewLabel}>
                OVERALL COMPLETION
              </Text>

              <View style={styles.percentageRow}>
                <Text style={styles.percentageValue}>
                  {statistics.completionPercentage}
                </Text>

                <Text style={styles.percentageSymbol}>
                  %
                </Text>
              </View>

              <Text style={styles.overviewMessage}>
                {statistics.completed} of{' '}
                {statistics.total} habits completed
              </Text>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width:
                        `${statistics.completionPercentage}%`,
                    },
                  ]}
                />
              </View>

              <Text style={styles.encouragement}>
                {statistics.completionPercentage === 100
                  ? 'Excellent work. Every habit is complete!'
                  : statistics.completionPercentage >= 60
                    ? 'Great progress. Keep the momentum going!'
                    : statistics.completionPercentage > 0
                      ? 'You have made a good start today.'
                      : 'Complete your first habit to begin.'}
              </Text>
            </View>

            <Text style={styles.sectionTitle}>
              Today at a glance
            </Text>

            <View style={styles.summaryGrid}>
              <SummaryCard
                title="Total habits"
                value={statistics.total}
                icon="layers-outline"
                colour="#8B5CF6"
              />

              <SummaryCard
                title="Completed"
                value={statistics.completed}
                icon="checkmark-circle-outline"
                colour="#22C55E"
              />

              <SummaryCard
                title="Pending"
                value={statistics.pending}
                icon="time-outline"
                colour="#F97316"
              />

              <SummaryCard
                title="Completion"
                value={`${statistics.completionPercentage}%`}
                icon="trending-up-outline"
                colour="#06B6D4"
              />
            </View>

            <Text style={styles.sectionTitle}>
              Frequency
            </Text>

            <View style={styles.frequencyCard}>
              <FrequencyRow
                title="Daily habits"
                count={statistics.daily}
                total={statistics.total}
                icon="sunny-outline"
                colour="#F59E0B"
              />

              <View style={styles.divider} />

              <FrequencyRow
                title="Weekly habits"
                count={statistics.weekly}
                total={statistics.total}
                icon="calendar-outline"
                colour="#8B5CF6"
              />
            </View>

            <Text style={styles.sectionTitle}>
              Category performance
            </Text>

            <View style={styles.categoryCard}>
              {categoryStatistics.map(
                (item, index) => (
                  <View key={item.category}>
                    <View style={styles.categoryRow}>
                      <View
                        style={[
                          styles.categoryIcon,
                          {
                            backgroundColor:
                              `${item.colour}20`,
                          },
                        ]}
                      >
                        <Ionicons
                          name={item.icon}
                          size={22}
                          color={item.colour}
                        />
                      </View>

                      <View style={styles.categoryContent}>
                        <View
                          style={
                            styles.categoryHeading
                          }
                        >
                          <Text
                            style={styles.categoryTitle}
                          >
                            {item.category}
                          </Text>

                          <Text
                            style={
                              styles.categoryPercentage
                            }
                          >
                            {item.percentage}%
                          </Text>
                        </View>

                        <Text
                          style={styles.categorySummary}
                        >
                          {item.completed} of {item.total}{' '}
                          completed
                        </Text>

                        <View
                          style={
                            styles.categoryProgressTrack
                          }
                        >
                          <View
                            style={[
                              styles.categoryProgressFill,
                              {
                                width:
                                  `${item.percentage}%`,
                                backgroundColor:
                                  item.colour,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    </View>

                    {index <
                      categoryStatistics.length - 1 && (
                      <View
                        style={styles.categoryDivider}
                      />
                    )}
                  </View>
                )
              )}
            </View>

            <View style={styles.insightCard}>
              <View style={styles.insightIcon}>
                <Ionicons
                  name="bulb-outline"
                  size={24}
                  color="#FACC15"
                />
              </View>

              <View style={styles.insightContent}>
                <Text style={styles.insightTitle}>
                  Progress insight
                </Text>

                <Text style={styles.insightText}>
                  {getProgressInsight(
                    statistics.completionPercentage,
                    statistics.pending
                  )}
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

interface SummaryCardProps {
  title: string;
  value: number | string;
  icon: keyof typeof Ionicons.glyphMap;
  colour: string;
}

function SummaryCard({
  title,
  value,
  icon,
  colour,
}: SummaryCardProps) {
  return (
    <View style={styles.summaryCard}>
      <View
        style={[
          styles.summaryIcon,
          {
            backgroundColor: `${colour}20`,
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={23}
          color={colour}
        />
      </View>

      <Text style={styles.summaryValue}>{value}</Text>

      <Text style={styles.summaryTitle}>{title}</Text>
    </View>
  );
}

interface FrequencyRowProps {
  title: string;
  count: number;
  total: number;
  icon: keyof typeof Ionicons.glyphMap;
  colour: string;
}

function FrequencyRow({
  title,
  count,
  total,
  icon,
  colour,
}: FrequencyRowProps) {
  const percentage =
    total === 0
      ? 0
      : Math.round((count / total) * 100);

  return (
    <View style={styles.frequencyRow}>
      <View
        style={[
          styles.frequencyIcon,
          {
            backgroundColor: `${colour}20`,
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={23}
          color={colour}
        />
      </View>

      <View style={styles.frequencyContent}>
        <View style={styles.frequencyHeading}>
          <Text style={styles.frequencyTitle}>
            {title}
          </Text>

          <Text style={styles.frequencyCount}>
            {count}
          </Text>
        </View>

        <View style={styles.frequencyProgressTrack}>
          <View
            style={[
              styles.frequencyProgressFill,
              {
                width: `${percentage}%`,
                backgroundColor: colour,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

function getProgressInsight(
  percentage: number,
  pending: number
): string {
  if (percentage === 100) {
    return 'You completed every habit today. Keep building on this consistency.';
  }

  if (percentage >= 75) {
    return `You are nearly there. Only ${pending} habit${pending === 1 ? '' : 's'} remaining.`;
  }

  if (percentage >= 50) {
    return 'You have completed more than half of your habits. Keep going.';
  }

  if (percentage > 0) {
    return 'Every completed habit counts. Focus on one small action at a time.';
  }

  return 'Start with the easiest habit to build momentum for the rest of the day.';
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 45,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  backButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  headerContent: {
    flex: 1,
    marginLeft: 15,
  },
  headerTitle: {
    color: '#F8FAFC',
    fontSize: 24,
    fontWeight: '900',
  },
  headerSubtitle: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 3,
  },
  errorContainer: {
    backgroundColor: '#451A1A',
    borderRadius: 14,
    padding: 13,
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorText: {
    flex: 1,
    color: '#FCA5A5',
    fontSize: 12,
    marginLeft: 9,
  },
  overviewCard: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#1E293B',
    borderRadius: 26,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.35)',
  },
  overviewGlow: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(124, 58, 237, 0.15)',
    right: -70,
    top: -80,
  },
  overviewLabel: {
    color: '#C4B5FD',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  percentageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 10,
  },
  percentageValue: {
    color: '#FFFFFF',
    fontSize: 54,
    lineHeight: 60,
    fontWeight: '900',
  },
  percentageSymbol: {
    color: '#A78BFA',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 6,
    marginLeft: 3,
  },
  overviewMessage: {
    color: '#CBD5E1',
    fontSize: 14,
    marginTop: 2,
  },
  progressTrack: {
    height: 12,
    backgroundColor: '#334155',
    borderRadius: 6,
    overflow: 'hidden',
    marginTop: 22,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 6,
  },
  encouragement: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 13,
  },
  sectionTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 28,
    marginBottom: 14,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryCard: {
    width: '48.5%',
    minHeight: 145,
    backgroundColor: '#1E293B',
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 16,
    marginBottom: 11,
  },
  summaryIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryValue: {
    color: '#F8FAFC',
    fontSize: 26,
    fontWeight: '900',
    marginTop: 15,
  },
  summaryTitle: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  frequencyCard: {
    backgroundColor: '#1E293B',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 17,
  },
  frequencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  frequencyIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frequencyContent: {
    flex: 1,
    marginLeft: 14,
  },
  frequencyHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  frequencyTitle: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
  },
  frequencyCount: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '900',
  },
  frequencyProgressTrack: {
    height: 7,
    backgroundColor: '#334155',
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 10,
  },
  frequencyProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 17,
  },
  categoryCard: {
    backgroundColor: '#1E293B',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 17,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryContent: {
    flex: 1,
    marginLeft: 14,
  },
  categoryHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  categoryTitle: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '800',
  },
  categoryPercentage: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '900',
  },
  categorySummary: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 4,
  },
  categoryProgressTrack: {
    height: 7,
    backgroundColor: '#334155',
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 10,
  },
  categoryProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  categoryDivider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 16,
  },
  insightCard: {
    backgroundColor: 'rgba(66, 32, 6, 0.65)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#854D0E',
    padding: 17,
    marginTop: 24,
    flexDirection: 'row',
  },
  insightIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: 'rgba(250, 204, 21, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightContent: {
    flex: 1,
    marginLeft: 13,
  },
  insightTitle: {
    color: '#FEF08A',
    fontSize: 14,
    fontWeight: '800',
  },
  insightText: {
    color: '#FDE68A',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },
  emptyCard: {
    backgroundColor: '#1E293B',
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 28,
    alignItems: 'center',
  },
  emptyIcon: {
    width: 78,
    height: 78,
    borderRadius: 25,
    backgroundColor: 'rgba(139, 92, 246, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 18,
  },
  emptyDescription: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
  },
  addHabitButton: {
    minHeight: 52,
    backgroundColor: '#7C3AED',
    borderRadius: 17,
    paddingHorizontal: 20,
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addHabitButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 8,
  },
  buttonPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
});