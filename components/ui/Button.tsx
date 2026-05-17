import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native'
import { useTheme } from '../../lib/theme'

type Props = {
  label: string
  onPress: () => void
  variant?: 'primary' | 'secondary' | 'ghost'
  loading?: boolean
  disabled?: boolean
  style?: ViewStyle
}

export function Button({ label, onPress, variant = 'primary', loading, disabled, style }: Props) {
  const { colors, fonts, fontSize } = useTheme()

  const bg = variant === 'primary' ? colors.fucsia
    : variant === 'secondary' ? colors.closetNegro
    : 'transparent'

  const textColor = variant === 'ghost' ? colors.closetNegro : colors.white

  const borderStyle = variant === 'ghost'
    ? { borderWidth: 1, borderColor: colors.closetNegro }
    : {}

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={[styles.base, { backgroundColor: bg }, borderStyle, style, (disabled || loading) && styles.disabled]}
    >
      {loading
        ? <ActivityIndicator color={textColor} size="small" />
        : <Text style={[styles.label, { color: textColor, fontFamily: fonts.sans, fontSize: fontSize.body }]}>
            {label}
          </Text>
      }
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: 9999,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { letterSpacing: 0 },
  disabled: { opacity: 0.5 },
})
