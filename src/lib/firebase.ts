import {
  FirebaseError,
  getApp,
  getApps,
  initializeApp,
} from "firebase/app";

import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from "firebase/auth";

import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

// Replace these values with your Firebase project's configuration.
const firebaseConfig = {
  apiKey: "AIzaSyBmX1pP9yYeMBUAFod1NtK4_QcipUzwpLw",
  authDomain: "projectappdev-43970.firebaseapp.com",
  projectId: "projectappdev-43970",
  storageBucket: "projectappdev-43970.firebasestorage.app",
  messagingSenderId: "202845708938",
  appId: "1:202845708938:web:34946d39acf2db45444373",
  measurementId: "G-V8MTJT37DC"
};


// Reuse the existing Firebase app during Fast Refresh.
const app = getApps().length > 0
  ? getApp()
  : initializeApp(firebaseConfig);

function setupAuth() {
  // Use Firebase's browser authentication when running on the web.
  if (Platform.OS === "web") {
    return getAuth(app);
  }

  // Keep users signed in on Android and iOS.
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch (error) {
    if (
      error instanceof FirebaseError &&
      error.code === "auth/already-initialized"
    ) {
      return getAuth(app);
    }

    throw error;
  }
}

const auth = setupAuth();
const db = getFirestore(app);

export { app, auth, db };