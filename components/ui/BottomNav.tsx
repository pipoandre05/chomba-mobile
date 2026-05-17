import { View, TouchableOpacity, Text, StyleSheet } from 'react-native'
import { useTheme } from '../../lib/theme'

export type NavRoute = 'feed' | 'closet' | 'matches' | 'perfil'

type Props = {
  active: NavRoute
  onPress: (route: NavRoute) => void
}

const TABS: { route: NavRoute; label: string; icon: string }[] = [
  { route: 'feed',    label: 'explorar', icon: '◎' },
  { route: 'closet',  label: 'closet',   icon: '□' },
  { route: 'matches', label: 'matches',  icon: '♡' },
  { route: 'perfil',  label: 'perfil',   icon: '○' },
]

export function BottomNav({ active, onPress }: Props) {
  const { c, colors, fonts, fontSize, layout } = useTheme()

  return (
    <View style={[
      styles.container,
      {
        backgroundColor: c.bg,
        borderTopColor: c.border,
        height: layout.bottomNavHeight,
      },
    ]}>
      {TABS.map(tab => {
        const isActive = tab.route === active
        return (
          <TouchableOpacity
            key={tab.route}
            onPress={() => onPress(tab.route)}
            activeOpacity={0.7}
            style={styles.tab}
          >
            <Text style={[
              styles.icon,
              { color: isActive ? colors.fucsia : c.textTertiary },
            ]}>
              {tab.icon}
            </Text>
            <Text style={[
              styles.label,
              {
                fontFamily: fonts.sans,
                fontSize: fontSize.caption,
                color: isActive ? c.text : c.textTertiary,
              },
            ]}>
              {tab.label}
            </Text>
            {/* Active dot — subordinate Fucsia element */}
            <View style={[
              styles.dot,
              { backgroundColor: isActive ? colors.fucsia : 'transparent' },
            ]} />
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingBottom: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
    gap: 2,
  },
  icon: {
    fontSize: 20,
    lineHeight: 24,
  },
  label: {
    letterSpacing: 0,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 9999,
    marginTop: 2,
  },
})
