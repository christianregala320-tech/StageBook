import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { FirebaseError } from "firebase/app";
import { sendPasswordResetEmail } from "firebase/auth";

import { auth } from "@/lib/firebase";

export default function ForgotPassword() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const sending = useRef(false);

  async function handleResetPassword() {
    if (sending.current) return;

    setErrorMessage("");
    setSuccessMessage("");

    const cleanEmail = email.trim();

    if (!cleanEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    sending.current = true;
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, cleanEmail);

      setSuccessMessage(
        "If an account exists for this email, you'll receive a password reset link. Check your inbox and spam folder."
      );
    } catch (error) {
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case "auth/user-not-found":
            // Keep the response consistent for account privacy.
            setSuccessMessage(
              "If an account exists for this email, you'll receive a password reset link. Check your inbox and spam folder."
            );
            break;

          case "auth/invalid-email":
            setErrorMessage("Please enter a valid email address.");
            break;

          case "auth/network-request-failed":
            setErrorMessage(
              "Check your internet connection and try again."
            );
            break;

          case "auth/too-many-requests":
            setErrorMessage(
              "Too many requests. Please wait before trying again."
            );
            break;

          case "auth/operation-not-allowed":
            setErrorMessage(
              "Password reset is unavailable. Enable Email/Password authentication in Firebase."
            );
            break;

          default:
            setErrorMessage(
              `Could not send the reset email (${error.code}). Please try again.`
            );
        }
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
    } finally {
      sending.current = false;
      setLoading(false);
    }
  }

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#FFFFFF" }}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          padding: 20,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {/* Back button */}
        <Pressable
          onPress={() => router.replace("/")}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Back to sign in"
          className="mb-5 self-start p-2"
          hitSlop={8}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color="#0F172A"
          />
        </Pressable>

        {/* Logo */}
        <View className="items-center">
          <Ionicons
            name="musical-notes"
            size={80}
            color="#138879"
          />

          <Text className="mt-2 font-poppins-bold-italic text-4xl text-slate-900">
            StageBook
          </Text>

          <Text className="mt-1 text-center font-poppins-light text-lg text-slate-600">
            Your songs, ready to sing
          </Text>
        </View>

        {/* Reset form */}
        <View className="mt-8">
          <Text className="font-poppins-bold text-2xl text-slate-900">
            Forgot Password?
          </Text>

          <Text className="mt-3 font-poppins text-sm leading-6 text-slate-600">
            Enter the email address you used to create your account.
            We’ll send you a link to reset your password.
          </Text>

          <Text className="mb-2 mt-6 font-poppins-semibold text-base text-slate-800">
            Email
          </Text>

          <TextInput
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setErrorMessage("");
              setSuccessMessage("");
            }}
            editable={!loading}
            placeholder="Enter your email"
            placeholderTextColor="#64748B"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            returnKeyType="done"
            onSubmitEditing={handleResetPassword}
            accessibilityLabel="Account email address"
            className="rounded-lg border border-gray-300 bg-white p-3 font-poppins text-base text-slate-900"
          />

          {/* Error */}
          {errorMessage ? (
            <View
              accessibilityRole="alert"
              className="mt-4 rounded-lg bg-red-50 p-4"
            >
              <Text className="font-poppins text-sm text-red-700">
                {errorMessage}
              </Text>
            </View>
          ) : null}

          {/* Confirmation */}
          {successMessage ? (
            <View
              accessibilityRole="alert"
              className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4"
            >
              <Ionicons
                name="mail-outline"
                size={28}
                color="#166534"
              />

              <Text className="mt-2 font-poppins-semibold text-base text-green-800">
                Check your email
              </Text>

              <Text className="mt-2 font-poppins text-sm leading-6 text-green-800">
                {successMessage}
              </Text>
            </View>
          ) : null}

          {/* Send button */}
          <Pressable
            onPress={handleResetPassword}
            disabled={loading || Boolean(successMessage)}
            accessibilityRole="button"
            accessibilityState={{
              disabled: loading || Boolean(successMessage),
              busy: loading,
            }}
            className="mt-6 items-center justify-center rounded-lg bg-green-800 py-4"
            style={{
              opacity: loading || successMessage ? 0.6 : 1,
            }}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="font-poppins-bold text-lg text-white">
                {successMessage
                  ? "Reset link requested"
                  : "Send reset link"}
              </Text>
            )}
          </Pressable>

          {/* Return to login */}
          <Pressable
            onPress={() => router.replace("/")}
            disabled={loading}
            accessibilityRole="button"
            className="mt-5 items-center py-3"
          >
            <Text className="font-poppins-semibold text-base text-green-800">
              Back to sign in
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}