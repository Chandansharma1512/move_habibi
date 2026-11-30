import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Platform, Text, useWindowDimensions } from 'react-native';
import { colors, fonts } from '@/src/theme/tokens';

function TabGlyph({ label, color }: { label: string; color: string }) {
  return (
    <Text
      style={{
        color,
        fontSize: Platform.OS === 'web' ? 12 : 11,
        fontFamily: fonts.bodyMedium,
      }}
    >
      {label}
    </Text>
  );
}

export default function TabsLayout() {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const hideTabBar = Platform.OS === 'web' && width >= 900;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tealInk,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: hideTabBar
          ? { display: 'none' }
          : {
              backgroundColor: colors.paper,
              borderTopColor: colors.line,
              height: 60,
              paddingTop: 4,
            },
        tabBarLabelStyle: {
          fontFamily: fonts.bodyMedium,
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('nav.home'),
          tabBarIcon: ({ color }) => <TabGlyph label="⌂" color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="browse"
        options={{
          title: t('nav.browse'),
          tabBarIcon: ({ color }) => <TabGlyph label="⌕" color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="sell"
        options={{
          title: t('nav.sell'),
          tabBarIcon: ({ color }) => <TabGlyph label="＋" color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: t('nav.messages'),
          tabBarIcon: ({ color }) => <TabGlyph label="✉" color={String(color)} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: t('nav.account'),
          tabBarIcon: ({ color }) => <TabGlyph label="☺" color={String(color)} />,
        }}
      />
    </Tabs>
  );
}
