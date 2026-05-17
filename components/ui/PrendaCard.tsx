import { View, Text, Image, StyleSheet, Dimensions } from 'react-native'
import { useTheme } from '../../lib/theme'
import { Tag } from './Tag'

const { width: SCREEN_WIDTH } = Dimensions.get('window')

type Props = {
  imageUri: string
  name: string
  talla: string
  userHandle: string
  // Width context: 'feed' (full card), 'grid' (half screen column)
  context?: 'feed' | 'grid'
}

export function PrendaCard({ imageUri, name, talla, userHandle, context = 'feed' }: Props) {
  const { c, fonts, fontSize, spacing, layout } = useTheme()

  const cardWidth = context === 'grid'
    ? (SCREEN_WIDTH - layout.screenPaddingH * 2) / 2
    : SCREEN_WIDTH - layout.screenPaddingH * 2

  const imageHeight = context === 'grid' ? cardWidth * 1.3 : cardWidth * 1.25

  return (
    <View style={[styles.card, { width: cardWidth }]}>
      <Image
        source={{ uri: imageUri }}
        style={[styles.image, { width: cardWidth, height: imageHeight }]}
        resizeMode="cover"
      />
      <View style={[styles.meta, { paddingHorizontal: spacing.s12, paddingVertical: spacing.s12 }]}>
        <Text
          numberOfLines={1}
          style={[styles.name, { color: c.text, fontFamily: fonts.sans, fontSize: fontSize.body }]}
        >
          {name}
        </Text>
        <View style={styles.row}>
          <Tag label={talla} selected />
          <Text style={[styles.handle, { color: c.textTertiary, fontFamily: fonts.sans, fontSize: fontSize.caption }]}>
            @{userHandle}
          </Text>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'transparent',
  },
  image: {
    // 0px radius — structural, no exceptions
  },
  meta: {
    gap: 6,
  },
  name: {
    letterSpacing: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  handle: {
    letterSpacing: 0,
  },
})
