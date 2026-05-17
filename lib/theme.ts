import { useColorScheme } from 'react-native'

export const colors = {
  light: {
    bg:             '#F5F0EB',
    surface:        '#F5F0EB',
    surfaceRaised:  '#EDE8E1',
    text:           '#0F1923',
    textSecondary:  '#4A4A48',
    textTertiary:   '#888480',
    border:         '#D6D0C8',
    borderInput:    '#C4BFB8',
  },
  dark: {
    bg:             '#0F1923',
    surface:        '#162030',
    surfaceRaised:  '#1D2D3D',
    text:           '#F5F0EB',
    textSecondary:  '#9E9993',
    textTertiary:   '#6B6762',
    border:         '#2A3B4D',
    borderInput:    '#2A3B4D',
  },
  // Fixed — same in both themes
  fucsia:      '#E63B6F',
  closetNegro: '#0F1923',
  linoCanvas:  '#F5F0EB',
  linoProfundo:'#EDE8E1',
  lima:        '#C8F03D',
  terracota:   '#FF8C42',
  matchMenta:  '#C8F0DC',
  white:       '#FFFFFF',
}

export const fonts = {
  sans:   'Manrope_500Medium',
  dispMd: 'Epilogue_700Bold',
  dispLg: 'Epilogue_800ExtraBold',
  dispXl: 'Epilogue_900Black',
}

export const fontSize = {
  caption:    12,
  bodySm:     14,
  body:       17,
  subheading: 25,
  headingSm:  34,
  heading:    48,
  headingLg:  61,   // --font-disp only, min size for Epilogue
  displaySm:  96,   // wordmark match screen
  display:    154,  // watermark wordmark
}

export const lineHeight = {
  caption:    18,   // 12 * 1.5
  bodySm:     20,   // 14 * 1.4
  body:       23,   // 17 * 1.38
  subheading: 29,   // 25 * 1.14
  headingSm:  39,   // 34 * 1.14
  heading:    55,   // 48 * 1.14
  headingLg:  67,   // 61 * 1.1
  displaySm:  96,   // 96 * 1.0
  display:    154,  // 154 * 1.0
}

export const letterSpacing = {
  headingLg:  -2.4,  // 61 * -0.04em
  displaySm:  -4.8,  // 96 * -0.05em
  display:    -7.7,  // 154 * -0.05em
}

export const spacing = {
  s8:   8,
  s12:  12,
  s16:  16,
  s20:  20,
  s24:  24,
  s32:  32,
  s40:  40,
  s48:  48,
  s64:  64,
  s80:  80,
  s96:  96,
  s120: 120,
  s160: 160,
}

export const radius = {
  none: 0,
  full: 9999,
}

export const layout = {
  screenPaddingH: 20,
  bottomNavHeight: 64,
  topNavHeight: 56,
  maxContentWidth: 480,
}

export function useTheme() {
  const scheme = useColorScheme() ?? 'light'
  return {
    scheme,
    c: colors[scheme],
    colors,
    fonts,
    fontSize,
    lineHeight,
    letterSpacing,
    spacing,
    radius,
    layout,
  }
}
