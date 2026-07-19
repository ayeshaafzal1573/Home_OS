import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Card } from '../../../components';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import type { MainTabParamList, Bill } from '../../../types';

interface UpcomingBillsProps {
  bills: Bill[];
}

export function UpcomingBills({ bills }: UpcomingBillsProps) {
  const scheme = useThemeStore((s) => s.scheme);
  const theme = colors[scheme];
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>();

  if (!bills || bills.length === 0) return null;

  return (
    <View>
      <View style={{
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: spacing.md,
      }}>
        <Text style={[typography.heading3, { color: theme.text }]}>
          Upcoming Bills
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Bills')}>
          <Text style={[typography.captionBold, { color: theme.primary }]}>See all</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.md }}>
        {bills.map((bill) => {
          const daysUntil = Math.ceil(
            (new Date(bill.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
          );
          const isOverdue = daysUntil < 0;
          const displayDays = isOverdue ? Math.abs(daysUntil) : daysUntil;
          const label = isOverdue ? 'days overdue' : daysUntil === 0 ? 'Due today' : 'days left';

          return (
            <Card key={bill.id} style={{ width: 150, gap: spacing.sm }}>
              <Text style={[typography.label, { color: theme.textSecondary }]}>
                {bill.billType}
              </Text>
              <Text style={[typography.heading2, { color: isOverdue ? theme.error : theme.text }]}>
                Rs. {Number(bill.amount).toFixed(0)}
              </Text>
              <Text style={[typography.caption, {
                color: isOverdue ? theme.error : theme.warning,
              }]}>
                {displayDays} {label}
              </Text>
            </Card>
          );
        })}
      </ScrollView>
    </View>
  );
}
