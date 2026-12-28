import {
  Text,
  View,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link } from "expo-router";
import { useState } from "react";
import { FirebaseError } from "firebase/app";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "expo-router";

import { auth } from "@/lib/firebase";

export default function CreateAccount() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const router = useRouter();

  async function handleCreateAccount() {
    if (loading || successMessage) return;

    setErrorMessage("");
    setSuccessMessage("");

    const cleanEmail = email.trim();

    if (!cleanEmail || !password || !confirmPassword) {
      setErrorMessage("Please fill in all fields.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Use a password with at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await createUserWithEmailAndPassword(auth, cleanEmail, password);

      setPassword("");
      setConfirmPassword("");
      setSuccessMessage("Account created! You are now signed in.");

      router.push("/");
    } catch (error) {
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case "auth/email-already-in-use":
            setErrorMessage("This email already has an account. Please sign in.");
            break;

          case "auth/invalid-email":
            setErrorMessage("Please enter a valid email address.");
            break;

          case "auth/weak-password":
          case "auth/password-does-not-meet-requirements":
            setErrorMessage(
              "Choose a stronger password that meets your project's password policy."
            );
            break;

          case "auth/network-request-failed":
            setErrorMessage("Check your internet connection and try again.");
            break;

          case "auth/too-many-requests":
            setErrorMessage("Too many attempts. Please try again later.");
            break;

          case "auth/operation-not-allowed":
            setErrorMessage(
              "Enable Email/Password authentication in Firebase Console."
            );
            break;

          default:
            setErrorMessage(`Could not create account (${error.code}).`);
        }
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  const disabled = loading || Boolean(successMessage);

  return (
    <ScrollView
      className="flex-1 bg-white"
      contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <View className="items-center justify-center">
        <Ionicons name="musical-notes" size={68} color="#138879" />

        <Text className="font-poppins-bold-italic text-4xl text-slate-900">
          StageBook
        </Text>

        <Text className="font-poppins-light text-lg text-slate-600">
          Your songs, ready to sing
        </Text>
      </View>

      <View className="mt-6">
        <Text className="font-poppins-bold text-xl text-slate-900">
          Create Account
        </Text>

        {/* Email */}
        <View className="mt-4">
          <Text className="mb-2 font-poppins-semibold text-sm text-slate-800">
            Email
          </Text>

          <TextInput
            className="w-full rounded-lg border border-gray-300 bg-white p-3 font-poppins text-base text-slate-900"
            placeholder="Enter your email"
            placeholderTextColor="#64748b"
            value={email}
            onChangeText={setEmail}
            editable={!disabled}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            accessibilityLabel="Email"
          />
        </View>

        {/* Password */}
        <View className="mt-4">
          <Text className="mb-2 font-poppins-semibold text-sm text-slate-800">
            Password
          </Text>

          <View className="flex-row items-center rounded-lg border border-gray-300 px-3">
            <TextInput
              className="flex-1 py-3 font-poppins text-base text-slate-900"
              placeholder="Enter your password"
              placeholderTextColor="#64748b"
              value={password}
              onChangeText={setPassword}
              editable={!disabled}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              accessibilityLabel="Password"
            />

            <Pressable
              onPress={() => setShowPassword((previous) => !previous)}
              accessibilityRole="button"
              accessibilityLabel={
                showPassword ? "Hide password" : "Show password"
              }
              hitSlop={8}
              className="p-2"
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={24}
                color="#6B7280"
              />
            </Pressable>
          </View>

          <Text className="mt-1 font-poppins text-xs text-slate-500">
            At least 8 characters
          </Text>
        </View>

        {/* Confirm password */}
        <View className="mt-4">
          <Text className="mb-2 font-poppins-semibold text-sm text-slate-800">
            Confirm Password
          </Text>

          <View className="flex-row items-center rounded-lg border border-gray-300 px-3">
            <TextInput
              className="flex-1 py-3 font-poppins text-base text-slate-900"
              placeholder="Enter your password again"
              placeholderTextColor="#64748b"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              editable={!disabled}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              accessibilityLabel="Confirm password"
            />

            <Pressable
              onPress={() =>
                setShowConfirmPassword((previous) => !previous)
              }
              accessibilityRole="button"
              accessibilityLabel={
                showConfirmPassword
                  ? "Hide confirmed password"
                  : "Show confirmed password"
              }
              hitSlop={8}
              className="p-2"
            >
              <Ionicons
                name={
                  showConfirmPassword ? "eye-off-outline" : "eye-outline"
                }
                size={24}
                color="#6B7280"
              />
            </Pressable>
          </View>
        </View>

        {/* Feedback */}
        {errorMessage ? (
          <Text
            accessibilityRole="alert"
            className="mt-4 font-poppins text-sm text-red-600"
          >
            {errorMessage}
          </Text>
        ) : null}

        {successMessage ? (
          <Text
            accessibilityRole="alert"
            className="mt-4 font-poppins text-sm text-green-800"
          >
            {successMessage}
          </Text>
        ) : null}

        {/* Create account button */}
        <Pressable
          onPress={handleCreateAccount}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityState={{ disabled, busy: loading }}
          className="mt-5 w-full items-center justify-center rounded-lg bg-green-800 py-3"
          style={{ opacity: disabled ? 0.6 : 1 }}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="font-poppins-bold text-lg text-white">
              {successMessage ? "Account created" : "Create account"}
            </Text>
          )}
        </Pressable>
      </View>

      {!successMessage && !loading ? (
        <Link
          href="/"
          replace
          className="mt-5 text-center font-poppins-semibold text-green-800"
        >
          Back to sign in
        </Link>
      ) : null}


  

      
    </ScrollView>
  );
}