import { View, Text, StyleSheet } from 'react-native'
import { useTheme } from '../../lib/theme'

type BubbleProps = {
  text: string
  variant: 'sent' | 'received'
}

type TimestampProps = {
  text: string
}

export function ChatBubble({ text, variant }: BubbleProps) {
  const { c, colors, fonts, fontSize, spacing } = useTheme()

  const isSent = variant === 'sent'

  const bgColor = isSent ? c.surfaceRaised : c.surface
  const borderStyle = isSent
    ? {}
    : { borderWidth: 1, borderColor: c.border }

  return (
    <View style={[styles.container, isSent ? styles.sentContainer : styles.receivedContainer]}>
      <View style={[
        styles.bubble,
        {
          backgroundColor: bgColor,
          paddingHorizontal: spacing.s16,
          paddingVertical: spacing.s12,
        },
        borderStyle,
      ]}>
        <Text style={[
          styles.text,
          {
            color: c.text,
            fontFamily: fonts.sans,
            fontSize: fontSize.body,
            lineHeight: 23,
          },
        ]}>
          {text}
        </Text>
      </View>
    </View>
  )
}

export function ChatTimestamp({ text }: TimestampProps) {
  const { c, fonts, fontSize } = useTheme()
  return (
    <Text style={[
      styles.timestamp,
      { color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption },
    ]}>
      {text}
    </Text>
  )
}

const styles = StyleSheet.create({
  container: {
    maxWidth: '75%',
  },
  sentContainer: {
    alignSelf: 'flex-end',
  },
  receivedContainer: {
    alignSelf: 'flex-start',
  },
  bubble: {
    // 0px border-radius — structural
  },
  text: {
    letterSpacing: 0,
  },
  timestamp: {
    alignSelf: 'center',
    letterSpacing: 0,
    marginVertical: 8,
  },
})
