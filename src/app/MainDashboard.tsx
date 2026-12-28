import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { collection, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged, signOut } from "firebase/auth";

import { auth, db } from "@/lib/firebase";

type Song = {
  id: string;
  title: string;
  artist: string;
  lyrics: string;
};

export default function MainDashboard() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [songs, setSongs] = useState<Song[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let stopSongs: (() => void) | undefined;

    const stopAuth = onAuthStateChanged(auth, (user) => {
      // Remove the previous account's listener and songs.
      stopSongs?.();
      stopSongs = undefined;

      setSongs([]);
      setSearch("");
      setEmail(user?.email ?? "");
      setErrorMessage("");

      if (!user) {
        setLoading(false);
        router.replace("/");
        return;
      }

      setLoading(true);

      const songsRef = collection(db, "users", user.uid, "songs");

      stopSongs = onSnapshot(
        songsRef,
        (snapshot) => {
          const storedSongs: Song[] = snapshot.docs.map((document) => {
            const data = document.data();

            return {
              id: document.id,
              title: typeof data.title === "string" ? data.title : "",
              artist: typeof data.artist === "string" ? data.artist : "",
              lyrics: typeof data.lyrics === "string" ? data.lyrics : "",
            };
          });

          storedSongs.sort((a, b) => a.title.localeCompare(b.title));

          setSongs(storedSongs);
          setErrorMessage("");
          setLoading(false);
        },
        (error) => {
          console.error("Could not load songs:", error);

          setSongs([]);
          setErrorMessage("Could not load your songs. Please try again.");
          setLoading(false);
        }
      );
    });

    return () => {
      stopAuth();
      stopSongs?.();
    };
  }, [router]);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setErrorMessage("");

    try {
      await signOut(auth);
      // The auth listener above redirects to the sign-in screen.
    } catch {
      setErrorMessage("Could not sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  const searchText = search.trim().toLowerCase();

  const filteredSongs = songs.filter((song) =>
    `${song.title} ${song.artist}`.toLowerCase().includes(searchText)
  );

  return (
    <View className="flex-1 bg-white">
      <ScrollView
        contentContainerStyle={{
          padding: 20,
          paddingTop: 24,
          paddingBottom: 32,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Sign out */}
        <View className="mb-4 items-end">
          <Pressable
            onPress={handleLogout}
            disabled={loggingOut}
            accessibilityRole="button"
            accessibilityState={{
              disabled: loggingOut,
              busy: loggingOut,
            }}
            className="p-2"
          >
            <Text className="font-poppins-bold text-green-800">
              {loggingOut ? "Signing out..." : "Sign Out"}
            </Text>
          </Pressable>
        </View>

        {/* Greeting */}
        <Text className="font-poppins-bold text-sm text-green-800">
          {email ? `Hello, ${email}!` : "Welcome to StageBook"}
        </Text>

        <Text className="mt-2 font-poppins-bold text-4xl text-black">
          My Songs
        </Text>

        {/* Search */}
        <View className="mt-4 flex-row items-center rounded-lg border border-gray-300 px-3">
          <TextInput
            placeholder="Search your songs"
            placeholderTextColor="#64748b"
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            accessibilityLabel="Search songs"
            className="flex-1 py-3 font-poppins text-base text-slate-900"
          />

          <Ionicons name="search-outline" size={24} color="#64748b" />
        </View>

        {/* Song list */}
        <View className="mt-5">
          {errorMessage ? (
            <Text
              accessibilityRole="alert"
              className="mb-4 font-poppins text-sm text-red-600"
            >
              {errorMessage}
            </Text>
          ) : null}

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#138879"
              style={{ marginTop: 24 }}
            />
          ) : errorMessage ? null : filteredSongs.length === 0 ? (
            <Text className="mt-4 font-poppins text-slate-500">
              {searchText
                ? "No matching songs."
                : "No songs yet. Add your first song!"}
            </Text>
          ) : (
            filteredSongs.map((song) => (
  <Pressable
    key={song.id}
    onPress={() =>
      router.push({
        pathname: "/SongDetails",
        params: { id: song.id },
      })
    }
    accessibilityRole="button"
    accessibilityLabel={`Open ${song.title}`}
    className="mb-3 rounded-lg border border-green-800 p-4"
  >
    <Text className="font-poppins-bold text-lg text-black">
      {song.title}
    </Text>

    <Text className="mt-1 font-poppins-light text-slate-600">
      By {song.artist || "Unknown artist"}
    </Text>

    <Text
      numberOfLines={3}
      className="mt-3 font-poppins text-sm text-slate-700"
    >
      {song.lyrics}
    </Text>
  </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      {/* Fixed bottom button */}
      <View className="border-t border-gray-200 bg-white px-5 pb-8 pt-3">
        <Pressable
          onPress={() => router.push("/AddSongs")}
          disabled={loading || loggingOut || !email}
          accessibilityRole="button"
          className="items-center rounded-lg bg-green-800 p-4"
          style={{
            opacity: loading || loggingOut || !email ? 0.6 : 1,
          }}
        >
          <Text className="font-poppins-bold text-lg text-white">
            + Add Song
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
