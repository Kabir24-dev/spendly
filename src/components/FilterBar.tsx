import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { categories, type IconName } from '../constants/categories';
import type { Filters, FilterAction } from '../utils/filters';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { text } from '../theme/typography';

type ChipProps = {
  label: string;
  icon: IconName;
  color?: string;
  active?: boolean;
  onPress: () => void;
};

function Chip({ label, icon, color = colors.primary, active, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && { borderColor: color, backgroundColor: colors.surfaceRaised }]}
    >
      <Ionicons name={icon} size={16} color={color} />
      <Text style={styles.chipText}>{label}</Text>
    </Pressable>
  );
}

type Props = {
  filters: Filters;
  dispatch: (action: FilterAction) => void;
};

export default function FilterBar({ filters, dispatch }: Props) {
  return (
    <View style={styles.wrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        <Chip
          label="All"
          icon="apps"
          active={filters.category === 'all'}
          onPress={() => dispatch({ type: 'setCategory', category: 'all' })}
        />
        {categories.map((c) => (
          <Chip
            key={c.id}
            label={c.label}
            icon={c.icon}
            color={c.color}
            active={filters.category === c.id}
            onPress={() => dispatch({ type: 'setCategory', category: c.id })}
          />
        ))}
      </ScrollView>

      <View style={styles.row}>
        <Chip
          label={filters.period === 'all' ? 'All time' : 'This month'}
          icon="calendar"
          onPress={() => dispatch({ type: 'togglePeriod' })}
        />
        <Chip
          label={filters.sort === 'newest' ? 'Newest' : 'Highest'}
          icon="swap-vertical"
          onPress={() => dispatch({ type: 'toggleSort' })}
        />
        <Chip label="Reset" icon="close" color={colors.danger} onPress={() => dispatch({ type: 'reset' })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  chipText: { ...text.label, color: colors.textMain },
});