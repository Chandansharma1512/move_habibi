import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { Platform, Text, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '@/src/theme/tokens';
import { nativeInset } from '@/src/utils/safeArea';

/** Content height for icons + labels (excludes system bottom inset). */
const TAB_BAR_CONTENT_HEIGHT = 60;

type TabSymbolName = {
  ios: 'house' | 'magnifyingglass' | 'plus' | 'envelope' | 'person';
  android: 'home' | 'search' | 'add' | 'mail' | 'person';
  web: 'home' | 'search' | 'add' | 'mail' | 'person';
};

function TabIcon({ name, color }: { name: TabSymbolName; color: string }) {
  return (
    <SymbolView
      name={name}
      tintColor={color}
      size={22}
      fallback={
        <Text
          style={{
            color,
            fontSize: Platform.OS === 'web' ? 12 : 11,
            fontFamily: fonts.bodyMedium,
          }}
        >
          {name.ios === 'house'
            ? '⌂'
            : name.ios === 'magnifyingglass'
              ? '⌕'
              : name.ios === 'plus'
                ? '＋'
                : name.ios === 'envelope'
                  ? '✉'
                  : '◎'}
        </Text>
      }
    />
  );
}

export default function TabsLayout() {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const hideTabBar = Platform.OS === 'web' && width >= 900;
  // Fixed height: 60 overrode React Navigation’s default bottom safe-area
  // padding, so the tab bar sat under Android’s nav/gesture bar (and would
  // also clip the iOS home indicator). Grow height by insets.bottom.
  const bottomInset = nativeInset(insets.bottom);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Instant tab switches — never mimic a stack push between tabs.
        animation: 'none',
        freezeOnBlur: true,
        lazy: true,
        tabBarActiveTintColor: colors.tealInk,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: hideTabBar
          ? { display: 'none' }
          : {
              backgroundColor: colors.paper,
              borderTopColor: colors.line,
              height: TAB_BAR_CONTENT_HEIGHT + bottomInset,
              paddingTop: 4,
              paddingBottom: bottomInset,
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
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: 'house', android: 'home', web: 'home' }}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="browse"
        options={{
          title: t('nav.browse'),
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="sell"
        options={{
          title: t('nav.sell'),
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: 'plus', android: 'add', web: 'add' }}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: t('nav.messages'),
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: 'envelope', android: 'mail', web: 'mail' }}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: t('nav.account'),
          tabBarIcon: ({ color }) => (
            <TabIcon
              name={{ ios: 'person', android: 'person', web: 'person' }}
              color={String(color)}
            />
          ),
        }}
      />
    </Tabs>
  );
}
