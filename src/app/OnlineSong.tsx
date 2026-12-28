import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase";
import { getOnlineSong, songKey, type OnlineSong } from "@/lib/lyrics";

// Shows the lyrics of a song found online, with a button to add it to My Songs.
export default function OnlineSongScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const songId = Array.isArray(id) ? id[0] : id;

  const [song, setSong] = useState<OnlineSong | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  // null means the user's own songs are still loading.
  const [mySongKeys, setMySongKeys] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Load the lyrics.
  useEffect(() => {
    if (!songId) return;

    const controller = new AbortController();

    getOnlineSong(songId, controller.signal)
      .then(setSong)
      .catch(() => {
        if (!controller.signal.aborted) setLoadFailed(true);
      });

    return () => controller.abort();
  }, [songId]);

  // Watch the user's songs, so we know if this one is already added.
  useEffect(() => {
    let stopSongs: (() => void) | undefined;

    const stopAuth = onAuthStateChanged(auth, (user) => {
      stopSongs?.();
      stopSongs = undefined;
      setMySongKeys(null);

      if (!user) {
        router.replace("/");
        return;
      }

      stopSongs = onSnapshot(
        collection(db, "users", user.uid, "songs"),
        (snapshot) => {
          setMySongKeys(
            snapshot.docs.map((document) => {
              const data = document.data();

              return songKey({
                title: typeof data.title === "string" ? data.title : "",
                artist: typeof data.artist === "string" ? data.artist : "",
              });
            })
          );
        },
        (error) => {
          console.error("Could not check your songs:", error);
          setSaveError("Could not check your songs. Please go back and try again.");
        }
      );
    });

    return () => {
      stopAuth();
      stopSongs?.();
    };
  }, [router]);

  const alreadyAdded =
    song !== null && mySongKeys !== null && mySongKeys.includes(songKey(song));
  const buttonDisabled = saving || alreadyAdded || mySongKeys === null;

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/MainDashboard");
    }
  }

  async function handleAdd() {
    const user = auth.currentUser;

    if (!song || !user || buttonDisabled) return;

    setSaving(true);
    setSaveError("");

    try {
      // Same fields as the Add Songs screen. The fixed id stops a double tap
      // from saving the song twice.
      const songRef = doc(db, "users", user.uid, "songs", `online-${song.id}`);

      await setDoc(songRef, {
        title: song.title,
        artist: song.artist || "Unknown artist",
        lyrics: song.lyrics,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Could not add song:", error);
      setSaveError("Could not add this song. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#101112" }}>
      <View className="flex-row px-5 py-3">
        <Pressable
          onPress={goBack}
          accessibilityRole="button"
          className="flex-row items-center py-2"
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          <Text className="ml-2 font-poppins text-sm text-white">Songs</Text>
        </Pressable>
      </View>

      {loadFailed || !songId ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text
            accessibilityRole="alert"
            className="text-center font-poppins text-base text-white"
          >
            Could not load these lyrics. Check your internet connection and try
            again.
          </Text>
        </View>
      ) : !song ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      ) : (
        <>
          <ScrollView
            className="flex-1"
            contentContainerStyle={{
              paddingHorizontal: 28,
              paddingTop: 16,
              paddingBottom: 40,
            }}
          >
            <Text className="text-center font-poppins-bold text-2xl text-white">
              {song.title}
            </Text>

            <Text className="mt-2 text-center font-poppins text-base text-gray-300">
              {song.artist || "Unknown artist"}
            </Text>

            <Text
              selectable
              className="mt-8 font-poppins text-white"
              style={{ fontSize: 20, lineHeight: 30 }}
            >
              {song.lyrics}
            </Text>
          </ScrollView>

          <View className="px-6 pb-4 pt-3">
            {saveError ? (
              <Text
                accessibilityRole="alert"
                className="mb-3 font-poppins text-sm text-red-400"
              >
                {saveError}
              </Text>
            ) : null}

            <Pressable
              onPress={handleAdd}
              disabled={buttonDisabled}
              accessibilityRole="button"
              accessibilityState={{ disabled: buttonDisabled, busy: saving }}
              className="items-center rounded-lg bg-green-800 p-4"
              style={{ opacity: buttonDisabled ? 0.6 : 1 }}
            >
              <Text className="font-poppins-bold text-lg text-white">
                {alreadyAdded
                  ? "✓ In My Songs"
                  : saving
                    ? "Adding..."
                    : "+ Add to My Songs"}
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
