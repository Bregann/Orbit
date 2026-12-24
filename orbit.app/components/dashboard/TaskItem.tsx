import { ThemedText } from '@/components/themed-text';
import { TaskPriorityType } from '@/interfaces/api/tasks/TaskPriorityType';
import { createCommonStyles } from '@/styles/commonStyles';
import { useColorScheme, View } from 'react-native';

interface TaskItemProps {
  title: string;
  date: string;
  priority: TaskPriorityType;
}

export function TaskItem({ title, date, priority }: TaskItemProps) {
  const scheme = useColorScheme() ?? 'light';
  const styles = createCommonStyles(scheme);
  const isDark = scheme === 'dark';

  const getPriorityColour = (priority: TaskPriorityType) => {
    switch (priority) {
      case TaskPriorityType.Critical: return '#DC2626';
      case TaskPriorityType.High: return '#EF4444';
      case TaskPriorityType.Medium: return '#F59E0B';
      case TaskPriorityType.Low: return '#10B981';
      default: return '#95E1D3';
    }
  };

  // The same colours for the date, made dark (or light) enough to meet WCAG AA contrast (4.5:1) on the item
  const getPriorityTextColour = (priority: TaskPriorityType) => {
    switch (priority) {
      case TaskPriorityType.Critical: return isDark ? '#FE6B5F' : '#D82525';
      case TaskPriorityType.High: return isDark ? '#FF6A64' : '#CD3939';
      case TaskPriorityType.Medium: return isDark ? '#F59E0B' : '#9D6304';
      case TaskPriorityType.Low: return isDark ? '#10B981' : '#088058';
      default: return isDark ? '#95E1D3' : '#4D7870';
    }
  };

  const priorityColour = getPriorityColour(priority);

  return (
    <View style={[styles.listItem, styles.taskItem]}>
      <View style={[styles.priorityDot, { backgroundColor: priorityColour }]} />
      <View style={styles.taskContent}>
        <ThemedText style={styles.taskTitle}>{title}</ThemedText>
      </View>
      <View style={styles.taskDate}>
        <ThemedText style={[styles.taskDateText, { color: getPriorityTextColour(priority) }]}>
          {date}
        </ThemedText>
      </View>
    </View>
  );
}
