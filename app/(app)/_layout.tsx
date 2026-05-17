import { Tabs } from 'expo-router'
import { View, Text, StyleSheet } from 'react-native'
import { useTheme } from '../../lib/theme'

function TabIcon({ label, active }: { label: string; active: boolean }) {
  const { c, colors, fonts, fontSize } = useTheme()
  return (
    <View style={styles.tabItem}>
      <Text style={[
        styles.tabLabel,
        {
          color: active ? c.text : c.textTertiary,
          fontFamily: fonts.sans,
          fontSize: fontSize.caption,
          letterSpacing: 0,
        },
      ]}>
        {label}
      </Text>
      {/* Active dot — 6px, subordinate Fucsia element */}
      <View style={[
        styles.dot,
        { backgroundColor: active ? colors.fucsia : 'transparent' },
      ]} />
    </View>
  )
}

export default function AppLayout() {
  const { c, layout } = useTheme()
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: c.bg,
          borderTopColor: c.border,
          borderTopWidth: 1,
          height: layout.bottomNavHeight,
          paddingBottom: 8,
          paddingTop: 0,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="feed"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon label="explorar" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="closet"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon label="closet" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon label="matches" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          tabBarIcon: ({ focused }) => <TabIcon label="perfil" active={focused} />,
        }}
      />
      <Tabs.Screen name="chat/[id]" options={{ href: null }} />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  tabItem: { alignItems: 'center', gap: 3 },
  tabLabel: {},
  dot: { width: 6, height: 6, borderRadius: 9999 },
})
