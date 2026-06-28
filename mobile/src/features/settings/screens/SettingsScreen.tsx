import { View, Text, TouchableOpacity } from 'react-native';
import { useThemeStore } from '../../../store';
import { colors, typography, spacing } from '../../../theme';
import { Card } from '../../../components';

export function SettingsScreen() {
  const { scheme, toggle } = useThemeStore();
  const theme = colors[scheme];

  return (
    <View style={{ flex: 1, backgroundColor: theme.background, padding: spacing.xl, gap: spacing.lg }}>
      <Text style={[typography.heading1, { color: theme.text }]}>Settings</Text>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[typography.bodyBold, { color: theme.text }]}>Dark Mode</Text>
          <TouchableOpacity
            onPress={toggle}
            style={{
              width: 50, height: 28, borderRadius: 14,
              backgroundColor: scheme === 'dark' ? theme.primary : theme.border,
              justifyContent: 'center',
              paddingHorizontal: 3,
            }}
          >
            <View style={{
              width: 22, height: 22, borderRadius: 11,
              backgroundColor: '#fff',
              alignSelf: scheme === 'dark' ? 'flex-end' : 'flex-start',
            }} />
          </TouchableOpacity>
        </View>
      </Card>
    </View>
  );
}
