import { useDatabaseListener } from "@/hooks/queries/useLocalDatabase";
import { usePreemptiveUploadWorker } from "@/hooks/usePreemptiveUploadWorker";
import { useUnlockCrumb } from "@/hooks/useUnlockCrumb";
import { Stack } from "expo-router";

const screenOptions = { headerShown: false } as const;

function DbListener() {
  useDatabaseListener();
  return null;
}

function UnlockCrumb() {
  useUnlockCrumb()
  return null
}

export default function MainScreen() {
  usePreemptiveUploadWorker({ concurrency: 3, enabled: true })

  return (
    <>
      <DbListener />
      <UnlockCrumb />
      <Stack screenOptions={screenOptions}>
        <Stack.Screen name="map" />
      </Stack>
    </>
  );
}