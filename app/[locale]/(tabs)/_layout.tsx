import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Platform, Text } from 'react-native';
import { colors, fonts } from '@/src/theme/tokens';

function TabGlyph({ label, color }: { label: string; color: string }) {
  return (
    <Text
      style={{
        color,
        fontSize: Platform.OS === 'web' ? 11 : 10,
        fontFamily: fonts.bodyMedium,
      }}
    >
      {label}
    </Text>
  );
}

export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tealInk,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.paper,
          borderTopColor: colors.line,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.bodyMedium,
          fontSize: 12,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.home'),
          tabBarIcon: ({ color }) => (
            <TabGlyph label="⌂" color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="browse"
        options={{
          title: t('nav.browse'),
          tabBarIcon: ({ color }) => (
            <TabGlyph label="⌕" color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="sell"
        options={{
          title: t('nav.sell'),
          tabBarIcon: ({ color }) => (
            <TabGlyph label="＋" color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: t('nav.messages'),
          tabBarIcon: ({ color }) => (
            <TabGlyph label="✉" color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: t('nav.account'),
          tabBarIcon: ({ color }) => (
            <TabGlyph label="☺" color={String(color)} />
          ),
        }}
      />
    </Tabs>
  );
}
