import { useState } from 'react'
import { TextInput, View, Text, StyleSheet, TextInputProps } from 'react-native'
import { useTheme } from '../../lib/theme'

type Props = TextInputProps & {
  label: string
}

export function Input({ label, ...props }: Props) {
  const [focused, setFocused] = useState(false)
  const { c, colors, fonts, fontSize } = useTheme()

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption }]}>
        {label.toUpperCase()}
      </Text>
      <TextInput
        {...props}
        onFocus={e => { setFocused(true); props.onFocus?.(e) }}
        onBlur={e => { setFocused(false); props.onBlur?.(e) }}
        placeholderTextColor={c.textTertiary}
        style={[
          styles.input,
          {
            color: c.text,
            fontFamily: fonts.sans,
            fontSize: fontSize.body,
            borderBottomColor: focused ? colors.fucsia : c.borderInput,
            borderBottomWidth: focused ? 1.5 : 1,
          },
          props.style,
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: { letterSpacing: 1.5 },
  input: {
    paddingVertical: 12,
    paddingHorizontal: 0,
    backgroundColor: 'transparent',
  },
})
