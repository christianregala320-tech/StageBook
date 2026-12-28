import { Text, View, ScrollView, TextInput, Pressable,  } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useState } from 'react';
import { Link } from "expo-router";

import { ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { FirebaseError } from "firebase/app";
import { signInWithEmailAndPassword } from "firebase/auth";
import ForgotPassword from './ForgotPassword';

import { auth } from "@/lib/firebase";

export default function Index() {

  const router = useRouter();

  const [goToForgotPassword, setGoToForgotPassword] = useState(false);


  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setloading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  async function handleLogin() {

    if (loading) return;

    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Please Enter Your email and password");
      return;
    }

    setloading(true);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);

      router.replace("/MainDashboard");


    } catch (error) {
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case "auth/invalid-credential":
          case "auth/user-not-found":
          case "auth/wrong-password":
          case "auth/invalid-email":
            setErrorMessage("Your email or password is incorrect.");
            break;

          case "auth/user-disabled":
            setErrorMessage("This account has been disabled.");
            break;

          case "auth/too-many-requests":
            setErrorMessage("Too many attempts. Please try again later.");
            break;

          case "auth/network-request-failed":
            setErrorMessage("Check your internet connection and try again.");
            break;

          default:
            setErrorMessage(`Could not sign in (${error.code}).`);
        }
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }

    } finally {
      setloading(false);
    }



  };


  if(goToForgotPassword) {
    return <ForgotPassword/>;
  }


  return (
    <ScrollView className="flex-1 bg-white p-3" keyboardShouldPersistTaps="handled">
      <View className="flex justify-center items-center">
        <Ionicons name="musical-notes" size={68} color="#138879" />
        <Text className="text-4xl font-poppins-bold-italic text-slate-900">StageBook</Text>
        <Text className="text-lg font-poppins-light text-slate-600">Your songs, ready to sing</Text>

      </View>

      <View className="flex flex-col mt-5">
        <Text className="font-poppins-bold text-xl text-slate-900">Welcome Back</Text>

        <View className="mt-5">
          <Text className="font-poppins-semibold text-sm text-slate-800 mb-2">Email</Text>
          <TextInput
            className="rounded-lg w-full border border-gray-300 bg-white text-slate-900 text-lg p-2"
            placeholderTextColor="#64748b"
            placeholder="Enter Your Email"
            value={email ?? ""}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            accessibilityLabel="Email"
          ></TextInput>
        </View>

        <View className="mt-5">
          <Text className="font-poppins-semibold text-sm text-slate-800 mb-2">Password</Text>
          <TextInput
            className="rounded-lg w-full border border-gray-300 bg-white text-slate-900 text-lg p-2 pr-14"
            placeholderTextColor="#64748b"
            placeholder="Enter Your Password"
            value={password ?? ""}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            accessibilityLabel="Password"
          />
          <Pressable
            onPress={() => setShowPassword((previous) => !previous)}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? "Hide password" : "Show password"}
            hitSlop={12}
            className="p-2 absolute right-[12px] top-[30px]"
          >
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={24}
              color="#6B7280"
            />
          </Pressable>


        </View>

        <View className="mt-2 flex justify-between flex-row p-2 ">

          <Link href="/ForgotPassword" >

          <Pressable accessibilityRole="link" onPress={() => setGoToForgotPassword(true)}>

          <Text className=" font-poppins-bold text-green-800 ">Forgot Password?</Text>

          </Pressable>

          </Link>
          <Link href="/CreateAccount" asChild>
            <Pressable accessibilityRole="link">
              <Text className=" font-poppins-bold text-green-800 ">Create account</Text>
            </Pressable>
          </Link>

        </View>



      </View>

      <View className="w-full flex justify-center items-center mt-2">
        {errorMessage ? (
          <Text accessibilityRole="alert" className="mb-3 text-sm text-red-600">
            {errorMessage}
          </Text>
        ) : null}
        <Pressable
          onPress={handleLogin}
          disabled={loading}
          accessibilityRole="button"
          accessibilityState={{ disabled: loading, busy: loading }}
          className="bg-green-800 w-full flex justify-center items-center py-3 rounded-lg"
        >
          
          {loading ? (

            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="font-poppins-bold text-lg text-white">
              Sign in
            </Text>
          )}
          </Pressable>

      </View>


    </ScrollView>


  );
}
