import type { TextStyle } from 'react-native';

// The exact font names, written once
export const fonts = {
  heading: 'SpaceGrotesk_600SemiBold',
  headingBold: 'SpaceGrotesk_700Bold',
  body: 'Manrope_400Regular',
  bodyMedium: 'Manrope_500Medium',
  bodySemi: 'Manrope_600SemiBold',
  bodyBold: 'Manrope_700Bold',
} as const;

// Ready-made text styles: spread them into a style, e.g. ...text.h1
export const text: Record<
  'amount' | 'h1' | 'h2' | 'h3' | 'body' | 'bodySmall' | 'label' | 'button' | 'caption',
  TextStyle
> = {
  amount: { fontFamily: fonts.headingBold, fontSize: 40, lineHeight: 48 },
  h1: { fontFamily: fonts.headingBold, fontSize: 28, lineHeight: 36 },
  h2: { fontFamily: fonts.heading, fontSize: 22, lineHeight: 30 },
  h3: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 26 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  bodySmall: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fonts.bodySemi, fontSize: 14, lineHeight: 20 },
  button: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 22 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16 },
};