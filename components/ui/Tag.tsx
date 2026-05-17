import { TouchableOpacity, Text, StyleSheet } from 'react-native'
import { useTheme } from '../../lib/theme'

type Props = {
  label: string
  selected?: boolean
  onPress?: () => void
}

export function Tag({ label, selected, onPress }: Props) {
  const { c, colors, fonts, fontSize } = useTheme()
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[
        styles.base,
        { backgroundColor: selected ? colors.fucsia : c.surfaceRaised },
      ]}
    >
      <Text style={[
        styles.label,
        {
          color: selected ? colors.white : c.text,
          fontFamily: fonts.sans,
          fontSize: fontSize.caption,
        },
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 9999,
    paddingVertical: 4,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },
  label: { letterSpacing: 0.2 },
})
