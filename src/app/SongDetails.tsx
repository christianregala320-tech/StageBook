import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { onAuthStateChanged } from "firebase/auth";
import {
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase";

type Song = {
  title: string;
  artist: string;
  lyrics: string;
};

export default function SongDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const songId = Array.isArray(id) ? id[0] : id;

  const [song, setSong] = useState<Song | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [lyrics, setLyrics] = useState("");

  const [fontSize, setFontSize] = useState(24);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const busy = saving || deleting;

  useEffect(() => {
    let stopSong: (() => void) | undefined;

    const stopAuth = onAuthStateChanged(auth, (user) => {
      stopSong?.();
      stopSong = undefined;

      setSong(null);
      setEditing(false);
      setConfirmDelete(false);
      setErrorMessage("");
      setActionError("");

      if (!user) {
        setLoading(false);
        router.replace("/");
        return;
      }

      if (!songId) {
        setLoading(false);
        setErrorMessage("No song was selected.");
        return;
      }

      setLoading(true);

      const songRef = doc(db, "users", user.uid, "songs", songId);

      stopSong = onSnapshot(
        songRef,
        (snapshot) => {
          if (!snapshot.exists()) {
            setSong(null);
            setErrorMessage("This song no longer exists.");
            setLoading(false);
            return;
          }

          const data = snapshot.data();

          setSong({
            title: typeof data.title === "string" ? data.title : "",
            artist: typeof data.artist === "string" ? data.artist : "",
            lyrics: typeof data.lyrics === "string" ? data.lyrics : "",
          });

          setErrorMessage("");
          setLoading(false);
        },
        (error) => {
          console.error("Could not load song:", error);
          setSong(null);
          setErrorMessage("Could not load this song.");
          setLoading(false);
        }
      );
    });

    return () => {
      stopAuth();
      stopSong?.();
    };
  }, [songId, router]);

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/MainDashboard");
    }
  }

  function startEditing() {
    if (!song) return;

    setTitle(song.title);
    setArtist(song.artist);
    setLyrics(song.lyrics);
    setActionError("");
    setConfirmDelete(false);
    setEditing(true);
  }

  function cancelEditing() {
    setEditing(false);
    setActionError("");
  }

  async function handleSave() {
    if (busy) return;

    const user = auth.currentUser;

    if (!user || !songId) {
      setActionError("Please sign in again.");
      return;
    }

    if (!title.trim() || !artist.trim() || !lyrics.trim()) {
      setActionError("Please fill in all fields.");
      return;
    }

    setSaving(true);
    setActionError("");

    try {
      const songRef = doc(db, "users", user.uid, "songs", songId);

      await updateDoc(songRef, {
        title: title.trim(),
        artist: artist.trim(),
        lyrics: lyrics.trim(),
        updatedAt: serverTimestamp(),
      });

      setEditing(false);
    } catch (error) {
      console.error("Could not update song:", error);
      setActionError("Could not save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (busy) return;

    const user = auth.currentUser;

    if (!user || !songId) {
      setActionError("Please sign in again.");
      return;
    }

    setDeleting(true);
    setActionError("");

    try {
      const songRef = doc(db, "users", user.uid, "songs", songId);

      await deleteDoc(songRef);

      goBack();
    } catch (error) {
      console.error("Could not delete song:", error);
      setActionError("Could not delete the song. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#101112" }}
    >
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 py-3">
        <Pressable
          onPress={editing ? cancelEditing : goBack}
          disabled={busy}
          accessibilityRole="button"
          className="flex-row items-center py-2"
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />

          <Text className="ml-2 font-poppins text-sm text-white">
            {editing ? "Cancel" : "Songs"}
          </Text>
        </Pressable>

        {song && !loading && !errorMessage ? (
          <Pressable
            onPress={editing ? handleSave : startEditing}
            disabled={busy}
            accessibilityRole="button"
            className="px-2 py-2"
            hitSlop={8}
          >
            <Text className="font-poppins-semibold text-sm text-white">
              {saving ? "Saving..." : editing ? "Save" : "Edit"}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      ) : errorMessage || !song ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text
            accessibilityRole="alert"
            className="text-center font-poppins text-base text-white"
          >
            {errorMessage || "Song not found."}
          </Text>
        </View>
      ) : editing ? (
        /* Edit form */
        <ScrollView
          contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          <Text className="mb-5 font-poppins-bold text-2xl text-white">
            Edit song
          </Text>

          <Text className="mb-2 font-poppins-semibold text-sm text-white">
            Song title
          </Text>

          <TextInput
            value={title}
            onChangeText={setTitle}
            editable={!busy}
            accessibilityLabel="Song title"
            className="mb-5 rounded-lg border border-gray-600 bg-gray-900 p-3 font-poppins text-base text-white"
          />

          <Text className="mb-2 font-poppins-semibold text-sm text-white">
            Artist
          </Text>

          <TextInput
            value={artist}
            onChangeText={setArtist}
            editable={!busy}
            accessibilityLabel="Artist"
            className="mb-5 rounded-lg border border-gray-600 bg-gray-900 p-3 font-poppins text-base text-white"
          />

          <Text className="mb-2 font-poppins-semibold text-sm text-white">
            Lyrics
          </Text>

          <TextInput
            value={lyrics}
            onChangeText={setLyrics}
            editable={!busy}
            multiline
            textAlignVertical="top"
            accessibilityLabel="Song lyrics"
            className="min-h-[300px] rounded-lg border border-gray-600 bg-gray-900 p-3 font-poppins text-base text-white"
          />

          {actionError ? (
            <Text
              accessibilityRole="alert"
              className="mt-4 font-poppins text-sm text-red-400"
            >
              {actionError}
            </Text>
          ) : null}

          <Pressable
            onPress={handleSave}
            disabled={busy}
            accessibilityRole="button"
            className="mt-5 items-center rounded-lg bg-green-800 p-4"
            style={{ opacity: busy ? 0.6 : 1 }}
          >
            <Text className="font-poppins-bold text-white">
              {saving ? "Saving..." : "Save changes"}
            </Text>
          </Pressable>
        </ScrollView>
      ) : (
        /* Lyrics display */
        <>
          <ScrollView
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
              {song.artist}
            </Text>

            <Text
              selectable
              style={{
                fontFamily: "Poppins_400Regular",
                color: "#FFFFFF",
                fontSize,
                lineHeight: fontSize * 1.5,
                marginTop: 32,
              }}
            >
              {song.lyrics}
            </Text>
          </ScrollView>

          {/* Text size controls */}
          <View className="flex-row items-center justify-center gap-8 px-6 py-4">
            <Pressable
              onPress={() =>
                setFontSize((previous) => Math.max(16, previous - 2))
              }
              accessibilityRole="button"
              accessibilityLabel="Decrease lyrics text size"
              className="rounded-lg border border-gray-500 px-5 py-2"
            >
              <Text className="font-poppins-semibold text-lg text-white">
                A−
              </Text>
            </Pressable>

            <Pressable
              onPress={() =>
                setFontSize((previous) => Math.min(48, previous + 2))
              }
              accessibilityRole="button"
              accessibilityLabel="Increase lyrics text size"
              className="rounded-lg border border-gray-500 px-5 py-2"
            >
              <Text className="font-poppins-semibold text-lg text-white">
                A+
              </Text>
            </Pressable>
          </View>

          {/* Delete confirmation — works on mobile and web */}
          <View className="px-6 pb-4">
            {actionError ? (
              <Text
                accessibilityRole="alert"
                className="mb-3 font-poppins text-sm text-red-400"
              >
                {actionError}
              </Text>
            ) : null}

            {confirmDelete ? (
              <View className="rounded-lg border border-red-400 p-4">
                <Text className="font-poppins text-sm text-white">
                  Delete this song permanently? This cannot be undone.
                </Text>

                <View className="mt-4 flex-row justify-end gap-5">
                  <Pressable
                    onPress={() => setConfirmDelete(false)}
                    disabled={busy}
                    accessibilityRole="button"
                    className="p-2"
                  >
                    <Text className="font-poppins-semibold text-white">
                      Cancel
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleDelete}
                    disabled={busy}
                    accessibilityRole="button"
                    className="p-2"
                  >
                    <Text className="font-poppins-bold text-red-400">
                      {deleting ? "Deleting..." : "Delete"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <Pressable
                onPress={() => setConfirmDelete(true)}
                accessibilityRole="button"
                className="flex-row items-center justify-center py-3"
              >
                <Ionicons
                  name="trash-outline"
                  size={18}
                  color="#F87171"
                />

                <Text className="ml-2 font-poppins text-sm text-red-400">
                  Delete song
                </Text>
              </Pressable>
            )}
          </View>
        </>
      )}
    </SafeAreaView>
  );
}