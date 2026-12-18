import { useEffect } from "react";
import { Stack, type ErrorBoundaryProps } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import {
  useFonts,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from "@expo-google-fonts/manrope";
import { SettingsProvider, useSettings } from "../context/SettingsContext";
import { useExpensesHydrated } from "../hooks/useExpensesHydrated";
import { colors } from "../theme/colors";

SplashScreen.preventAutoHideAsync();

// Inside the Provider, so it can ask whether the settings are loaded
function Shell() {
  const { ready } = useSettings();
  const hydrated = useExpensesHydrated();
  const done = ready && hydrated;

  useEffect(() => {
    if (done) {
      SplashScreen.hideAsync();
    }
  }, [done]);

  if (!done) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </>
  );
}
import ErrorFallback from "../components/ErrorFallback";

// Expo Router uses this when any screen below the layout crashes
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return <ErrorFallback error={error} retry={retry} />;
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  if (!loaded && !error) return null;

  return (
    <SettingsProvider>
      <Shell />
    </SettingsProvider>
  );
}
