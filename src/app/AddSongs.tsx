
import { Text, View, ScrollView, TextInput, Pressable } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from 'react';

import { useRouter } from "expo-router";

import { addDoc, collection, serverTimestamp } from "firebase/firestore";

import { auth, db } from "@/lib/firebase";


export default function AddSongs() {

    const router = useRouter();

    const[songTitle, setSongTitle] = useState<string>("");
    const[songArtist, setSongArtist] = useState<string>("");
    const[songLyrics, setSongLyrics] = useState<string>("");

    const[saving, setSaving] = useState(false);
    const[errorMessage, setErrorMessage] = useState<string>("");
    const[successfullyAddedSong, setSuccessfullyAddedSong] = useState<string>("");

    async function handleSaveSong() {
        if(saving) return;

        setErrorMessage("");
        setSuccessfullyAddedSong("");

        const user = auth.currentUser;

        if(!user) {
            setErrorMessage("Please sign in First");
            return;
        }

        const title = songTitle.trim();
        const artist = songArtist.trim();
        const lyrics = songLyrics.trim();

        if(!title || !artist || !lyrics) {
            setErrorMessage("Please fill in the title, artist and song lyrics");
            return;

        }

        setSaving(true);
        setSuccessfullyAddedSong("");

        try {
             await addDoc(collection(db, "users", user.uid, "songs"), {
                title: title,
                artist: artist,
                lyrics: lyrics,
                createdAt: serverTimestamp(),

            });

            setSongTitle("");
            setSongArtist("");
            setSongLyrics("");
            setSuccessfullyAddedSong("Song added successfully");


        } catch {
            setErrorMessage("Could not save your song, please try again");

        } finally {
            setSaving(false);
        }
    }



    return (
        <ScrollView className="flex-1 bg-white p-4">

            <View className="flex flex-col">

                <Pressable className="mb-2 mt-7" onPress={() => router.push("./MainDashboard")}>
                    <Ionicons name="arrow-back" size={55} color="#111827" />
                </Pressable>


                <Text className="font-poppins-bold text-3xl text-black">Add Songs</Text>

                <View className="mt-7 p-2">
                    <Text className="font-poppins-semibold text-sm mb-1">Song title</Text>
                    <TextInput
                     className="border border-gray-300 p-3 rounded-lg text-lg"
                      placeholder="Enter the song title"
                      value={songTitle}
                      onChangeText={setSongTitle}></TextInput>
                </View>

                <View className="mt-2 p-2">
                    <Text className="font-poppins-semibold text-sm mb-1">Artist</Text>
                    <TextInput
                     className="border border-gray-300 p-3 rounded-lg text-lg"
                      placeholder="Enter the song Artist"
                      value={songArtist}
                      onChangeText={setSongArtist}></TextInput>
                </View>

                <View className="mt-2 p-2">
                    <Text className="font-poppins-semibold text-sm mb-1">Lyrics</Text>
                    <TextInput
                        className="border min-h-[220px] border-gray-300 p-3 rounded-lg text-lg"
                        placeholder="Enter the song Lyrics"
                        value={songLyrics}
                        onChangeText={setSongLyrics}
                        multiline
                        textAlignVertical="top"
                        accessibilityLabel="Song lyrics"></TextInput>
                </View>

                {errorMessage ? ( 
                    <Text accessibilityRole="alert" className="mt-3 font-poppins text-sm text-red-600">
                        {errorMessage}
                    </Text>
                ) : null}


                <Pressable
                onPress={handleSaveSong}
                disabled={saving}
                 className="bg-green-800 flex justify-center mt-2 items-center py-2 rounded-lg"
                 style={{ opacity: saving ? 0.6 : 1 }}>
                <Text className="font-poppins-bold text-lg text-white">
                    {saving ? "Saving..." : "Add Song"}
                    
                    </Text></Pressable>

                    {successfullyAddedSong ? (
                    <Text accessibilityRole="alert" className="mt-3 font-poppins-semibold text-sm text-green-800">
                        {successfullyAddedSong}
                    </Text>
                    ) : null}

            </View>


        </ScrollView>
    );
}
