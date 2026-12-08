import Ionicons from '@expo/vector-icons/Ionicons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  ActivityIndicator,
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
import { createHabit } from '../services/HabitService';
import {
  HabitCategory,
  HabitFrequency,
} from '../types/Habit';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'AddHabit'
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

export default function AddHabitScreen({
  navigation,
}: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [category, setCategory] =
    useState<HabitCategory>('Health');

  const [frequency, setFrequency] =
    useState<HabitFrequency>('Daily');

  const [selectedColour, setSelectedColour] =
    useState('#8B5CF6');

  const [validationError, setValidationError] =
    useState('');

  const [saveError, setSaveError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    setValidationError('');
    setSaveError('');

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

      await createHabit({
        title: trimmedTitle,
        description: trimmedDescription,
        category,
        frequency,
        color: selectedColour,
      });

      navigation.goBack();
    } catch (error) {
      console.error('Unable to create habit:', error);

      setSaveError(
        'Your habit could not be saved. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={styles.safeArea}
    >
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={
          Platform.OS === 'ios' ? 'padding' : undefined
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
                Add a new habit
              </Text>

              <Text style={styles.headerSubtitle}>
                Create a small action you can repeat.
              </Text>
            </View>
          </View>

          <View style={styles.previewCard}>
            <View
              style={[
                styles.previewIcon,
                {
                  backgroundColor: `${selectedColour}25`,
                },
              ]}
            >
              <Ionicons
                name={
                  categories.find(
                    (item) => item.label === category
                  )?.icon ?? 'sparkles-outline'
                }
                size={27}
                color={selectedColour}
              />
            </View>

            <View style={styles.previewContent}>
              <Text
                numberOfLines={1}
                style={styles.previewTitle}
              >
                {title.trim() || 'Your new habit'}
              </Text>

              <Text style={styles.previewMetadata}>
                {category} • {frequency}
              </Text>
            </View>

            <View
              style={[
                styles.previewColour,
                {
                  backgroundColor: selectedColour,
                },
              ]}
            />
          </View>

          <View style={styles.formCard}>
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>
                Habit name
              </Text>

              <Text style={styles.requiredText}>
                Required
              </Text>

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
                  placeholder="For example, drink more water"
                  placeholderTextColor="#64748B"
                  maxLength={60}
                  returnKeyType="next"
                  style={styles.textInput}
                />
              </View>

              <Text style={styles.characterCount}>
                {title.length}/60
              </Text>
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>
                Description
              </Text>

              <Text style={styles.optionalText}>
                Optional
              </Text>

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
                  placeholder="Why is this habit important to you?"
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
              Choose a category
            </Text>

            <Text style={styles.sectionSubtitle}>
              Categories make your habits easier to organise.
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

                    <View style={styles.frequencyTextContainer}>
                      <Text
                        style={[
                          styles.frequencyTitle,
                          isSelected &&
                            styles.frequencyTitleSelected,
                        ]}
                      >
                        {item}
                      </Text>

                      <Text style={styles.frequencyDescription}>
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
              Choose the colour used for this habit.
            </Text>

            <View style={styles.colourContainer}>
              {colours.map((item) => {
                const isSelected =
                  selectedColour === item.value;

                return (
                  <Pressable
                    key={item.value}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.name} accent colour`}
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
                      pressed && styles.colourButtonPressed,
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
            <View style={styles.validationMessage}>
              <Ionicons
                name="alert-circle-outline"
                size={20}
                color="#FCA5A5"
              />

              <Text style={styles.validationText}>
                {validationError}
              </Text>
            </View>
          )}

          {!!saveError && (
            <View style={styles.validationMessage}>
              <Ionicons
                name="cloud-offline-outline"
                size={20}
                color="#FCA5A5"
              />

              <Text style={styles.validationText}>
                {saveError}
              </Text>
            </View>
          )}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Save habit"
            disabled={isSaving}
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveButton,
              pressed &&
                !isSaving &&
                styles.saveButtonPressed,
              isSaving && styles.saveButtonDisabled,
            ]}
          >
            {isSaving ? (
              <>
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />

                <Text style={styles.saveButtonText}>
                  Saving...
                </Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="checkmark-circle-outline"
                  size={23}
                  color="#FFFFFF"
                />

                <Text style={styles.saveButtonText}>
                  Create Habit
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
    paddingBottom: 45,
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
    marginBottom: 18,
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
  previewColour: {
    width: 7,
    height: 42,
    borderRadius: 4,
  },
  formCard: {
    backgroundColor: '#1E293B',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#334155',
  },
  fieldContainer: {
    position: 'relative',
    marginBottom: 21,
  },
  fieldLabel: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 9,
  },
  requiredText: {
    position: 'absolute',
    right: 0,
    top: 1,
    color: '#A78BFA',
    fontSize: 11,
    fontWeight: '700',
  },
  optionalText: {
    position: 'absolute',
    right: 0,
    top: 1,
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
  validationMessage: {
    backgroundColor: '#451A1A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#7F1D1D',
    padding: 13,
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  validationText: {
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
  saveButtonDisabled: {
    opacity: 0.65,
  },
  buttonPressed: {
    opacity: 0.78,
  },
});