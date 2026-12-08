import { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  View,
} from 'react-native';

interface ProgressCardProps {
  total: number;
  completed: number;
  percentage: number;
}

export default function ProgressCard({
  total,
  completed,
  percentage,
}: ProgressCardProps) {
  const animatedProgress = useRef(
    new Animated.Value(0)
  ).current;

  useEffect(() => {
    Animated.timing(animatedProgress, {
      toValue: percentage,
      duration: 650,
      useNativeDriver: false,
    }).start();
  }, [animatedProgress, percentage]);

  const progressWidth = animatedProgress.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  const getMessage = (): string => {
    if (total === 0) {
      return 'Create your first habit to begin.';
    }

    if (percentage === 100) {
      return 'Excellent work. Every habit is complete!';
    }

    if (percentage >= 60) {
      return 'You are doing great. Keep the momentum going!';
    }

    if (percentage > 0) {
      return 'A strong start. Keep moving forward!';
    }

    return 'Complete a habit to begin today’s progress.';
  };

  return (
    <View style={styles.card}>
      <View style={styles.glowOne} />
      <View style={styles.glowTwo} />

      <View style={styles.headingRow}>
        <View style={styles.headingContent}>
          <Text style={styles.label}>TODAY&apos;S PROGRESS</Text>

          <Text style={styles.summary}>
            {completed} of {total} habits completed
          </Text>
        </View>

        <View style={styles.percentageContainer}>
          <Text style={styles.percentage}>
            {percentage}
          </Text>

          <Text style={styles.percentageSymbol}>%</Text>
        </View>
      </View>

      <View style={styles.track}>
        <Animated.View
          style={[
            styles.progress,
            {
              width: progressWidth,
            },
          ]}
        />
      </View>

      <View style={styles.footer}>
        <View style={styles.messageIndicator} />

        <Text style={styles.message}>{getMessage()}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: 'rgba(30, 41, 59, 0.94)',
    borderRadius: 24,
    padding: 20,
    marginTop: 22,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.24)',
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  glowOne: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(124, 58, 237, 0.16)',
    top: -70,
    right: -35,
  },
  glowTwo: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
    bottom: -50,
    left: -20,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headingContent: {
    flex: 1,
    marginRight: 14,
  },
  label: {
    color: '#C4B5FD',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  summary: {
    color: '#CBD5E1',
    fontSize: 14,
    marginTop: 7,
  },
  percentageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  percentage: {
    color: '#FFFFFF',
    fontSize: 34,
    lineHeight: 39,
    fontWeight: '900',
  },
  percentageSymbol: {
    color: '#A78BFA',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 3,
    marginLeft: 2,
  },
  track: {
    height: 11,
    backgroundColor: 'rgba(71, 85, 105, 0.72)',
    borderRadius: 6,
    overflow: 'hidden',
    marginTop: 22,
  },
  progress: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 6,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  messageIndicator: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginRight: 9,
  },
  message: {
    flex: 1,
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
  },
});