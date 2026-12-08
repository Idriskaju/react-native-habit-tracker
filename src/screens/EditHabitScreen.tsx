import Ionicons from '@expo/vector-icons/Ionicons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RootStackParamList } from '../navigation/navigationTypes';
import {
  deleteHabit,
  getHabitById,
  updateHabit,
} from '../services/HabitService';
import {
  HabitCategory,
  HabitFrequency,
} from '../types/Habit';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'EditHabit'
>;

interface CategoryOption {
  label: HabitCategory;
  icon: keyof typeof Ionicons.glyphMap;
}

interface ColourOption {
  name: string;
  value: string;
}

const categories: CategoryOption[] = [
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

const frequencies: HabitFrequency[] = [
  'Daily',
  'Weekly',
];

const colours: ColourOption[] = [
  {
    name: 'Purple',
    value: '#8B5CF6',
  },
  {
    name: 'Blue',
    value: '#3B82F6',
  },
  {
    name: 'Cyan',
    value: '#06B6D4',
  },
  {
    name: 'Green',
    value: '#22C55E',
  },
  {
    name: 'Orange',
    value: '#F97316',
  },
  {
    name: 'Pink',
    value: '#EC4899',
  },
];

export default function EditHabitScreen({
  route,
  navigation,
}: Props) {
  const { habitId } = route.params;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [category, setCategory] =
    useState<HabitCategory>('Health');

  const [frequency, setFrequency] =
    useState<HabitFrequency>('Daily');

  const [selectedColour, setSelectedColour] =
    useState('#8B5CF6');

  const [isCompleted, setIsCompleted] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [validationError, setValidationError] =
    useState('');

  const [screenError, setScreenError] = useState('');

  useEffect(() => {
    const loadHabit = async () => {
      try {
        setScreenError('');

        const habit = await getHabitById(habitId);

        if (!habit) {
          setScreenError(
            'This habit could not be found.'
          );

          return;
        }

        setTitle(habit.title);
        setDescription(habit.description ?? '');
        setCategory(habit.category);
        setFrequency(habit.frequency);
        setSelectedColour(habit.color);
        setIsCompleted(habit.isCompleted);
      } catch (error) {
        console.error('Unable to load habit:', error);

        setScreenError(
          'The habit could not be loaded.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadHabit();
  }, [habitId]);

  const handleUpdate = async () => {
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    setValidationError('');
    setScreenError('');

    if (!trimmedTitle) {
      setValidationError(
        'Please enter a name for your habit.'
      );

      return;
    }

    if (trimmedTitle.length < 3) {
      setValidationError(
        'The habit name must contain at least 3 characters.'
      );

      return;
    }

    try {
      setIsSaving(true);

      await updateHabit(habitId, {
        title: trimmedTitle,
        description: trimmedDescription,
        category,
        frequency,
        color: selectedColour,
        isCompleted,
      });

      navigation.goBack();
    } catch (error) {
      console.error('Unable to update habit:', error);

      setScreenError(
        'The habit could not be updated. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const performDelete = async () => {
    try {
      setIsDeleting(true);
      setScreenError('');

      await deleteHabit(habitId);

      navigation.goBack();
    } catch (error) {
      console.error('Unable to delete habit:', error);

      setScreenError(
        'The habit could not be deleted. Please try again.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete habit?',
      `Are you sure you want to delete "${title}"? This action cannot be undone.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: performDelete,
        },
      ]
    );
  };

  const selectedCategoryIcon =
    categories.find(
      (item) => item.label === category
    )?.icon ?? 'sparkles-outline';

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color="#8B5CF6"
        />

        <Text style={styles.loadingText}>
          Loading habit...
        </Text>
      </SafeAreaView>
    );
  }

  if (screenError && !title) {
    return (
      <SafeAreaView style={styles.errorScreen}>
        <View style={styles.errorIconContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={42}
            color="#FCA5A5"
          />
        </View>

        <Text style={styles.errorTitle}>
          Something went wrong
        </Text>

        <Text style={styles.errorDescription}>
          {screenError}
        </Text>

        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.returnButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Ionicons
            name="arrow-back"
            size={20}
            color="#FFFFFF"
          />

          <Text style={styles.returnButtonText}>
            Return to dashboard
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={styles.safeArea}
    >
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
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

            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>
                Edit habit
              </Text>

              <Text style={styles.headerSubtitle}>
                Update your habit details or remove it.
              </Text>
            </View>
          </View>

          <View style={styles.previewCard}>
            <View
              style={[
                styles.previewIcon,
                {
                  backgroundColor:
                    `${selectedColour}25`,
                },
              ]}
            >
              <Ionicons
                name={selectedCategoryIcon}
                size={27}
                color={selectedColour}
              />
            </View>

            <View style={styles.previewContent}>
              <Text
                numberOfLines={1}
                style={styles.previewTitle}
              >
                {title.trim() || 'Habit preview'}
              </Text>

              <Text style={styles.previewMetadata}>
                {category} • {frequency}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                isCompleted
                  ? styles.statusBadgeComplete
                  : styles.statusBadgePending,
              ]}
            >
              <Ionicons
                name={
                  isCompleted
                    ? 'checkmark-circle'
                    : 'time-outline'
                }
                size={15}
                color={
                  isCompleted
                    ? '#86EFAC'
                    : '#C4B5FD'
                }
              />

              <Text
                style={[
                  styles.statusBadgeText,
                  isCompleted
                    ? styles.statusTextComplete
                    : styles.statusTextPending,
                ]}
              >
                {isCompleted
                  ? 'Complete'
                  : 'Pending'}
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{
              checked: isCompleted,
            }}
            onPress={() =>
              setIsCompleted((current) => !current)
            }
            style={({ pressed }) => [
              styles.completionCard,
              isCompleted &&
                styles.completionCardSelected,
              pressed && styles.buttonPressed,
            ]}
          >
            <View
              style={[
                styles.completionIcon,
                isCompleted &&
                  styles.completionIconSelected,
              ]}
            >
              <Ionicons
                name={
                  isCompleted
                    ? 'checkmark'
                    : 'ellipse-outline'
                }
                size={22}
                color={
                  isCompleted
                    ? '#FFFFFF'
                    : '#94A3B8'
                }
              />
            </View>

            <View style={styles.completionContent}>
              <Text style={styles.completionTitle}>
                Completed today
              </Text>

              <Text style={styles.completionDescription}>
                Mark whether this habit has been completed.
              </Text>
            </View>

            <Ionicons
              name={
                isCompleted
                  ? 'checkmark-circle'
                  : 'chevron-forward'
              }
              size={22}
              color={
                isCompleted
                  ? '#22C55E'
                  : '#64748B'
              }
            />
          </Pressable>

          <View style={styles.formCard}>
            <View style={styles.fieldContainer}>
              <View style={styles.fieldHeader}>
                <Text style={styles.fieldLabel}>
                  Habit name
                </Text>

                <Text style={styles.requiredText}>
                  Required
                </Text>
              </View>

              <View
                style={[
                  styles.inputContainer,
                  !!validationError &&
                    !title.trim() &&
                    styles.inputContainerError,
                ]}
              >
                <Ionicons
                  name="create-outline"
                  size={20}
                  color="#94A3B8"
                />

                <TextInput
                  value={title}
                  onChangeText={(value) => {
                    setTitle(value);

                    if (validationError) {
                      setValidationError('');
                    }
                  }}
                  placeholder="Enter a habit name"
                  placeholderTextColor="#64748B"
                  maxLength={60}
                  style={styles.textInput}
                />
              </View>

              <Text style={styles.characterCount}>
                {title.length}/60
              </Text>
            </View>

            <View style={styles.fieldContainer}>
              <View style={styles.fieldHeader}>
                <Text style={styles.fieldLabel}>
                  Description
                </Text>

                <Text style={styles.optionalText}>
                  Optional
                </Text>
              </View>

              <View
                style={[
                  styles.inputContainer,
                  styles.descriptionContainer,
                ]}
              >
                <Ionicons
                  name="document-text-outline"
                  size={20}
                  color="#94A3B8"
                  style={styles.descriptionIcon}
                />

                <TextInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Why is this habit important?"
                  placeholderTextColor="#64748B"
                  maxLength={180}
                  multiline
                  textAlignVertical="top"
                  style={[
                    styles.textInput,
                    styles.descriptionInput,
                  ]}
                />
              </View>

              <Text style={styles.characterCount}>
                {description.length}/180
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Category
            </Text>

            <Text style={styles.sectionSubtitle}>
              Choose the category that best describes the
              habit.
            </Text>

            <View style={styles.categoryGrid}>
              {categories.map((item) => {
                const isSelected =
                  category === item.label;

                return (
                  <Pressable
                    key={item.label}
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: isSelected,
                    }}
                    onPress={() =>
                      setCategory(item.label)
                    }
                    style={({ pressed }) => [
                      styles.categoryButton,
                      isSelected &&
                        styles.categoryButtonSelected,
                      pressed && styles.buttonPressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.categoryIcon,
                        isSelected &&
                          styles.categoryIconSelected,
                      ]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={22}
                        color={
                          isSelected
                            ? '#FFFFFF'
                            : '#A78BFA'
                        }
                      />
                    </View>

                    <Text
                      style={[
                        styles.categoryText,
                        isSelected &&
                          styles.categoryTextSelected,
                      ]}
                    >
                      {item.label}
                    </Text>

                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color="#A78BFA"
                        style={styles.selectedCheck}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Frequency
            </Text>

            <Text style={styles.sectionSubtitle}>
              Select how often you plan to complete it.
            </Text>

            <View style={styles.frequencyContainer}>
              {frequencies.map((item) => {
                const isSelected =
                  frequency === item;

                return (
                  <Pressable
                    key={item}
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: isSelected,
                    }}
                    onPress={() => setFrequency(item)}
                    style={({ pressed }) => [
                      styles.frequencyButton,
                      isSelected &&
                        styles.frequencyButtonSelected,
                      pressed && styles.buttonPressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.radioOuter,
                        isSelected &&
                          styles.radioOuterSelected,
                      ]}
                    >
                      {isSelected && (
                        <View style={styles.radioInner} />
                      )}
                    </View>

                    <View
                      style={
                        styles.frequencyTextContainer
                      }
                    >
                      <Text
                        style={[
                          styles.frequencyTitle,
                          isSelected &&
                            styles.frequencyTitleSelected,
                        ]}
                      >
                        {item}
                      </Text>

                      <Text
                        style={
                          styles.frequencyDescription
                        }
                      >
                        {item === 'Daily'
                          ? 'Complete this habit every day'
                          : 'Complete this habit once a week'}
                      </Text>
                    </View>

                    <Ionicons
                      name={
                        item === 'Daily'
                          ? 'sunny-outline'
                          : 'calendar-outline'
                      }
                      size={23}
                      color={
                        isSelected
                          ? '#A78BFA'
                          : '#64748B'
                      }
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Accent colour
            </Text>

            <Text style={styles.sectionSubtitle}>
              Choose the colour displayed on the habit card.
            </Text>

            <View style={styles.colourContainer}>
              {colours.map((item) => {
                const isSelected =
                  selectedColour === item.value;

                return (
                  <Pressable
                    key={item.value}
                    accessibilityRole="button"
                    accessibilityLabel={
                      `${item.name} accent colour`
                    }
                    accessibilityState={{
                      selected: isSelected,
                    }}
                    onPress={() =>
                      setSelectedColour(item.value)
                    }
                    style={({ pressed }) => [
                      styles.colourButton,
                      {
                        backgroundColor: item.value,
                      },
                      isSelected &&
                        styles.colourButtonSelected,
                      pressed &&
                        styles.colourButtonPressed,
                    ]}
                  >
                    {isSelected && (
                      <Ionicons
                        name="checkmark"
                        size={22}
                        color="#FFFFFF"
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {!!validationError && (
            <View style={styles.messageContainer}>
              <Ionicons
                name="alert-circle-outline"
                size={20}
                color="#FCA5A5"
              />

              <Text style={styles.messageText}>
                {validationError}
              </Text>
            </View>
          )}

          {!!screenError && (
            <View style={styles.messageContainer}>
              <Ionicons
                name="cloud-offline-outline"
                size={20}
                color="#FCA5A5"
              />

              <Text style={styles.messageText}>
                {screenError}
              </Text>
            </View>
          )}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Save habit changes"
            disabled={isSaving || isDeleting}
            onPress={handleUpdate}
            style={({ pressed }) => [
              styles.saveButton,
              pressed &&
                !isSaving &&
                styles.saveButtonPressed,
              (isSaving || isDeleting) &&
                styles.disabledButton,
            ]}
          >
            {isSaving ? (
              <>
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />

                <Text style={styles.saveButtonText}>
                  Saving changes...
                </Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="save-outline"
                  size={22}
                  color="#FFFFFF"
                />

                <Text style={styles.saveButtonText}>
                  Save Changes
                </Text>
              </>
            )}
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Delete habit"
            disabled={isSaving || isDeleting}
            onPress={handleDelete}
            style={({ pressed }) => [
              styles.deleteButton,
              pressed &&
                !isDeleting &&
                styles.deleteButtonPressed,
              (isSaving || isDeleting) &&
                styles.disabledButton,
            ]}
          >
            {isDeleting ? (
              <>
                <ActivityIndicator
                  size="small"
                  color="#FCA5A5"
                />

                <Text style={styles.deleteButtonText}>
                  Deleting...
                </Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="trash-outline"
                  size={21}
                  color="#FCA5A5"
                />

                <Text style={styles.deleteButtonText}>
                  Delete Habit
                </Text>
              </>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 48,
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
  errorScreen: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  errorIconContainer: {
    width: 78,
    height: 78,
    borderRadius: 25,
    backgroundColor: '#451A1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorTitle: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 18,
  },
  errorDescription: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
  },
  returnButton: {
    minHeight: 54,
    backgroundColor: '#7C3AED',
    borderRadius: 17,
    paddingHorizontal: 22,
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  returnButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 9,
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
  headerText: {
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
    lineHeight: 18,
    marginTop: 3,
  },
  previewCard: {
    minHeight: 88,
    backgroundColor: '#1E293B',
    borderRadius: 22,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  previewIcon: {
    width: 54,
    height: 54,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewContent: {
    flex: 1,
    marginLeft: 14,
    marginRight: 8,
  },
  previewTitle: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '800',
  },
  previewMetadata: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 5,
  },
  statusBadge: {
    borderRadius: 11,
    paddingHorizontal: 9,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadgeComplete: {
    backgroundColor: 'rgba(34, 197, 94, 0.14)',
  },
  statusBadgePending: {
    backgroundColor: 'rgba(139, 92, 246, 0.14)',
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    marginLeft: 4,
  },
  statusTextComplete: {
    color: '#86EFAC',
  },
  statusTextPending: {
    color: '#C4B5FD',
  },
  completionCard: {
    minHeight: 78,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 15,
    marginTop: 14,
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  completionCardSelected: {
    borderColor: '#22C55E',
    backgroundColor: 'rgba(20, 83, 45, 0.45)',
  },
  completionIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completionIconSelected: {
    backgroundColor: '#16A34A',
  },
  completionContent: {
    flex: 1,
    marginLeft: 13,
  },
  completionTitle: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '800',
  },
  completionDescription: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
  formCard: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#334155',
  },
  fieldContainer: {
    marginBottom: 21,
  },
  fieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  fieldLabel: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 9,
  },
  requiredText: {
    color: '#A78BFA',
    fontSize: 11,
    fontWeight: '700',
  },
  optionalText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },
  inputContainer: {
    minHeight: 54,
    backgroundColor: '#0F172A',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputContainerError: {
    borderColor: '#EF4444',
  },
  textInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 14,
    marginLeft: 10,
    paddingVertical: 14,
  },
  descriptionContainer: {
    minHeight: 115,
    alignItems: 'flex-start',
  },
  descriptionIcon: {
    marginTop: 15,
  },
  descriptionInput: {
    minHeight: 100,
    paddingTop: 14,
  },
  characterCount: {
    color: '#64748B',
    fontSize: 10,
    textAlign: 'right',
    marginTop: 6,
  },
  section: {
    marginTop: 28,
  },
  sectionTitle: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 14,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryButton: {
    position: 'relative',
    width: '48.5%',
    minHeight: 78,
    backgroundColor: '#1E293B',
    borderRadius: 18,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 11,
  },
  categoryButtonSelected: {
    backgroundColor: '#2E1065',
    borderColor: '#8B5CF6',
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(139, 92, 246, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryIconSelected: {
    backgroundColor: '#7C3AED',
  },
  categoryText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 9,
  },
  categoryTextSelected: {
    color: '#FFFFFF',
  },
  selectedCheck: {
    position: 'absolute',
    right: 7,
    top: 7,
  },
  frequencyContainer: {
    gap: 11,
  },
  frequencyButton: {
    minHeight: 76,
    backgroundColor: '#1E293B',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#334155',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  frequencyButtonSelected: {
    backgroundColor: '#2E1065',
    borderColor: '#8B5CF6',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#64748B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: '#A78BFA',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#A78BFA',
  },
  frequencyTextContainer: {
    flex: 1,
    marginLeft: 13,
  },
  frequencyTitle: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '800',
  },
  frequencyTitleSelected: {
    color: '#FFFFFF',
  },
  frequencyDescription: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 4,
  },
  colourContainer: {
    backgroundColor: '#1E293B',
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  colourButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colourButtonSelected: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.08 }],
  },
  colourButtonPressed: {
    opacity: 0.75,
  },
  messageContainer: {
    backgroundColor: '#451A1A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#7F1D1D',
    padding: 13,
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  messageText: {
    flex: 1,
    color: '#FCA5A5',
    fontSize: 12,
    lineHeight: 18,
    marginLeft: 9,
  },
  saveButton: {
    height: 59,
    backgroundColor: '#7C3AED',
    borderRadius: 19,
    marginTop: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 7,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    marginLeft: 9,
  },
  saveButtonPressed: {
    opacity: 0.86,
    transform: [{ scale: 0.98 }],
  },
  deleteButton: {
    height: 56,
    backgroundColor: '#451A1A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#7F1D1D',
    marginTop: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: '#FCA5A5',
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 9,
  },
  deleteButtonPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.98 }],
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonPressed: {
    opacity: 0.78,
  },
});