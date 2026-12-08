import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  useCallback,
  useMemo,
  useState,
} from 'react';
import {
  ActivityIndicator,
  FlatList,
  ImageBackground,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HabitCard from '../components/HabitCard';
import ProgressCard from '../components/ProgressCard';
import StreakCard from '../components/StreakCard';
import { RootStackParamList } from '../navigation/navigationTypes';
import {
  getAllHabits,
  getHabitProgress,
  toggleHabitCompletion,
} from '../services/HabitService';
import { Habit } from '../types/Habit';
import CategoryFilter, {
  HabitCategoryFilter,
} from '../components/CategoryFilter';
import SearchBar from '../components/SearchBar';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'Dashboard'
>;

interface Progress {
  total: number;
  completed: number;
  percentage: number;
}

const initialProgress: Progress = {
  total: 0,
  completed: 0,
  percentage: 0,
};

function getGreeting(): string {
  const hour = new Date().getHours();

  if (hour < 12) {
    return 'Good morning';
  }

  if (hour < 18) {
    return 'Good afternoon';
  }

  return 'Good evening';
}

function getFormattedDate(): string {
  return new Intl.DateTimeFormat('en-ZA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
}

export default function DashboardScreen({
  navigation,
}: Props) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [progress, setProgress] =
    useState<Progress>(initialProgress);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [searchText, setSearchText] = useState('');

const [selectedCategory, setSelectedCategory] =
  useState<HabitCategoryFilter>('All');

  const filteredHabits = useMemo(() => {
  const normalizedSearch = searchText
    .trim()
    .toLowerCase();

  return habits.filter((habit) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      habit.category === selectedCategory;

    const searchableText = [
      habit.title,
      habit.description ?? '',
      habit.category,
      habit.frequency,
    ]
      .join(' ')
      .toLowerCase();

    const matchesSearch =
      !normalizedSearch ||
      searchableText.includes(normalizedSearch);

    return matchesCategory && matchesSearch;
  });
}, [habits, searchText, selectedCategory]);

  const loadDashboard = useCallback(async () => {
    try {
      setErrorMessage('');

      const [savedHabits, habitProgress] =
        await Promise.all([
          getAllHabits(),
          getHabitProgress(),
        ]);

      setHabits(savedHabits);
      setProgress(habitProgress);
    } catch (error) {
      console.error('Unable to load dashboard:', error);
      setErrorMessage('Unable to load your habits.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadDashboard();
    }, [loadDashboard])
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadDashboard();
  };

  const handleToggle = async (habitId: number) => {
    try {
      await toggleHabitCompletion(habitId);
      await loadDashboard();
    } catch (error) {
      console.error('Unable to update habit:', error);
      setErrorMessage('The habit could not be updated.');
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B5CF6" />

        <Text style={styles.loadingText}>
          Loading your habits...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={styles.container}
    >
      <FlatList
        data={filteredHabits}
        keyExtractor={(habit) => habit.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#8B5CF6"
            colors={['#8B5CF6']}
          />
        }
        ListHeaderComponent={
          <>
            <ImageBackground
              source={require('../../assets/dashboard.png')}
              style={styles.heroImage}
              imageStyle={styles.heroImageStyle}
              resizeMode="cover"
            >
              <View style={styles.heroOverlay}>
                <View style={styles.header}>
                  <View style={styles.headerTextContainer}>
                    <Text style={styles.greeting}>
                      {getGreeting()}, Idris
                    </Text>

                    <Text style={styles.date}>
                      {getFormattedDate()}
                    </Text>
                  </View>

                  <View style={styles.headerActions}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Open statistics"
                      onPress={() =>
                        navigation.navigate('Statistics')
                      }
                      style={({ pressed }) => [
                        styles.statisticsButton,
                        pressed && styles.headerButtonPressed,
                      ]}
                    >
                      <Ionicons
                        name="stats-chart-outline"
                        size={21}
                        color="#FFFFFF"
                      />
                    </Pressable>

                    <View style={styles.profile}>
                      <Text style={styles.profileText}>IK</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.heroContent}>
                  <Text style={styles.heroTitle}>
                    Build better habits
                  </Text>

                  <Text style={styles.heroSubtitle}>
                    Small actions create meaningful change.
                  </Text>
                </View>
              </View>
            </ImageBackground>

            <View style={styles.contentSection}>
             <ProgressCard {...progress} />

<StreakCard
  streak={5}
  completedToday={progress.completed}
  totalToday={progress.total}
/>

<View style={styles.searchSection}>
  <SearchBar
    value={searchText}
    onChangeText={setSearchText}
  />

  <CategoryFilter
    selectedCategory={selectedCategory}
    onSelectCategory={setSelectedCategory}
  />
</View>

<View style={styles.sectionHeader}>
  <View>
    <Text style={styles.sectionTitle}>
      Today's habits
    </Text>

    {(searchText ||
      selectedCategory !== 'All') && (
      <Text style={styles.resultSummary}>
        Showing {filteredHabits.length} of{' '}
        {habits.length}
      </Text>
    )}
  </View>

  <View style={styles.habitCount}>
    <Text style={styles.habitCountText}>
      {filteredHabits.length}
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
            </View>
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.habitCardWrapper}>
            <HabitCard
              habit={item}
              onToggle={handleToggle}
              onEdit={(habitId) =>
                navigation.navigate('EditHabit', {
                  habitId,
                })
              }
            />
          </View>
        )}
        ListEmptyComponent={
  habits.length === 0 ? (
    <View style={styles.emptyContainer}>
      <Ionicons
        name="sparkles-outline"
        size={50}
        color="#8B5CF6"
      />

      <Text style={styles.emptyTitle}>
        No habits yet
      </Text>

      <Text style={styles.emptyText}>
        Add your first habit and start building a
        better routine.
      </Text>

      <Pressable
        onPress={() =>
          navigation.navigate('AddHabit')
        }
        style={({ pressed }) => [
          styles.emptyButton,
          pressed && styles.buttonPressed,
        ]}
      >
        <Ionicons
          name="add"
          size={20}
          color="#FFFFFF"
        />

        <Text style={styles.emptyButtonText}>
          Add your first habit
        </Text>
      </Pressable>
    </View>
  ) : (
    <View style={styles.emptyContainer}>
      <Ionicons
        name="search-outline"
        size={50}
        color="#64748B"
      />

      <Text style={styles.emptyTitle}>
        No matching habits
      </Text>

      <Text style={styles.emptyText}>
        Try another search term or select a
        different category.
      </Text>

      <Pressable
        onPress={() => {
          setSearchText('');
          setSelectedCategory('All');
        }}
        style={({ pressed }) => [
          styles.clearFiltersButton,
          pressed && styles.buttonPressed,
        ]}
      >
        <Ionicons
          name="refresh-outline"
          size={19}
          color="#C4B5FD"
        />

        <Text style={styles.clearFiltersText}>
          Clear filters
        </Text>
      </Pressable>
    </View>
  )
}
      />

      <Pressable
  accessibilityRole="button"
  accessibilityLabel="Add a new habit"
  onPress={() => navigation.navigate('AddHabit')}
  style={({ pressed }) => [
    styles.floatingButton,
    pressed && styles.floatingButtonPressed,
  ]}
>
  <View style={styles.floatingButtonIcon}>
    <Ionicons name="add" size={22} color="#FFFFFF" />
  </View>

  <Text style={styles.floatingButtonText}>
    Add Habit
  </Text>
</Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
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
  listContent: {
    paddingBottom: 110,
  },
  heroImage: {
    minHeight: 300,
    marginHorizontal: 16,
    marginTop: 10,
    overflow: 'hidden',
    borderRadius: 28,
  },
  heroImageStyle: {
    borderRadius: 28,
  },
  heroOverlay: {
    flex: 1,
    minHeight: 300,
    padding: 20,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(15, 23, 42, 0.46)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
    marginRight: 16,
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  date: {
    color: '#E2E8F0',
    fontSize: 13,
    marginTop: 5,
  },
  profile: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(124, 58, 237, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  profileText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  heroContent: {
    paddingBottom: 8,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '900',
    maxWidth: 280,
  },
  heroSubtitle: {
    color: '#E2E8F0',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
    maxWidth: 280,
  },
  contentSection: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    marginTop: 28,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: '#F8FAFC',
    fontSize: 19,
    fontWeight: '700',
  },
  habitCount: {
    minWidth: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: '#312E81',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
    paddingHorizontal: 8,
  },
  habitCountText: {
    color: '#C4B5FD',
    fontSize: 12,
    fontWeight: '800',
  },
  errorContainer: {
    backgroundColor: '#451A1A',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorText: {
    flex: 1,
    color: '#FCA5A5',
    fontSize: 13,
    marginLeft: 8,
  },
  habitCardWrapper: {
    paddingHorizontal: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    color: '#F8FAFC',
    fontSize: 19,
    fontWeight: '700',
    marginTop: 14,
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 8,
  },
  floatingButton: {
  position: 'absolute',
  right: 22,
  bottom: 28,
  minWidth: 142,
  height: 58,
  borderRadius: 20,
  backgroundColor: '#7C3AED',
  paddingHorizontal: 12,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  elevation: 10,
  shadowColor: '#000000',
  shadowOffset: {
    width: 0,
    height: 5,
  },
  shadowOpacity: 0.35,
  shadowRadius: 8,
},
floatingButtonIcon: {
  width: 34,
  height: 34,
  borderRadius: 12,
  backgroundColor: 'rgba(255, 255, 255, 0.16)',
  alignItems: 'center',
  justifyContent: 'center',
},
floatingButtonText: {
  color: '#FFFFFF',
  fontSize: 14,
  fontWeight: '800',
  marginLeft: 9,
},
floatingButtonPressed: {
  opacity: 0.86,
  transform: [{ scale: 0.96 }],
},
searchSection: {
  marginTop: 24,
},
resultSummary: {
  color: '#64748B',
  fontSize: 11,
  marginTop: 4,
},
emptyButton: {
  minHeight: 50,
  backgroundColor: '#7C3AED',
  borderRadius: 16,
  paddingHorizontal: 18,
  marginTop: 20,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
},
emptyButtonText: {
  color: '#FFFFFF',
  fontSize: 13,
  fontWeight: '800',
  marginLeft: 8,
},
clearFiltersButton: {
  minHeight: 48,
  backgroundColor: '#1E293B',
  borderRadius: 16,
  borderWidth: 1,
  borderColor: '#4C1D95',
  paddingHorizontal: 18,
  marginTop: 20,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
},
clearFiltersText: {
  color: '#C4B5FD',
  fontSize: 13,
  fontWeight: '800',
  marginLeft: 8,
},
buttonPressed: {
  opacity: 0.78,
},
headerActions: {
  flexDirection: 'row',
  alignItems: 'center',
},
statisticsButton: {
  width: 46,
  height: 46,
  borderRadius: 15,
  backgroundColor: 'rgba(15, 23, 42, 0.65)',
  borderWidth: 1,
  borderColor: 'rgba(255, 255, 255, 0.3)',
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: 9,
},
headerButtonPressed: {
  opacity: 0.7,
  transform: [{ scale: 0.95 }],
},

});