
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

import API from "../services/api";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (email.trim() === "") {
      Alert.alert("Error", "Please enter your email");
      return;
    }

    if (password.trim() === "") {
      Alert.alert("Error", "Please enter your password");
      return;
    }

    try {
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      await AsyncStorage.setItem(
        "token",
        response.data.token
      );

      await AsyncStorage.setItem(
        "userName",
        response.data.user.name
      );

      Alert.alert("Success", "Login Successful!");
      navigation.navigate("Home");
    } catch (error) {
      console.log(error.response?.data);

      Alert.alert(
        "Login Failed",
        error.response?.data?.message || "Server Error"
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Ionicons name="home" size={34} color="#FFFFFF" />
          </View>

          <Text style={styles.logo}>StayWithMe</Text>
          <Text style={styles.tagline}>Find a place. Feel at home.</Text>
        </View>

        <View style={styles.headingContainer}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>
            Sign in to continue your search for the perfect stay.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Login to your account</Text>
          <Text style={styles.cardSubtitle}>
            Enter your details below to get started.
          </Text>

          <Text style={styles.label}>Email Address</Text>
          <View style={styles.inputContainer}>
            <Ionicons
              name="mail-outline"
              size={21}
              color="#718078"
            />

            <TextInput
              placeholder="Enter your email"
              placeholderTextColor="#A0AAA3"
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={21}
              color="#718078"
            />

            <TextInput
              placeholder="Enter your password"
              placeholderTextColor="#A0AAA3"
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />

            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={
                  showPassword
                    ? "eye-off-outline"
                    : "eye-outline"
                }
                size={21}
                color="#718078"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.forgotPasswordContainer}
            onPress={() => navigation.navigate("ForgotPassword")}
          >
            <Text style={styles.forgotPasswordText}>
              Forgot Password?
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleLogin}
            activeOpacity={0.85}
          >
            <Text style={styles.loginText}>LOGIN</Text>
            <Ionicons
              name="arrow-forward"
              size={20}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <View style={styles.registerContainer}>
            <Text style={styles.registerLabel}>
              Don't have an account?
            </Text>

            <TouchableOpacity
              onPress={() => navigation.navigate("Register")}
            >
              <Text style={styles.registerText}> Register</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.footer}>
          Your next home is just a few steps away.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({

  logoContainer: {
    alignItems: "center",
    marginBottom: 22,
  },

  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 19,
    backgroundColor: "#294C3B",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  logo: {
    fontSize: 26,
    fontWeight: "800",
    color: "#294C3B",
    letterSpacing: 2,
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 32,
  },

  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: "#294C3B",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 13,
    shadowColor: "#294C3B",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },

  logo: {
    fontSize: 29,
    fontWeight: "800",
    color: "#294C3B",
    letterSpacing: 2,
  },

  tagline: {
    fontSize: 13,
    color: "#78847B",
    marginTop: 7,
    letterSpacing: 0.6,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 20,
    paddingVertical: 20,
  },

  headingContainer: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    marginBottom: 15,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#263D31",
  },

  subtitle: {
    fontSize: 13,
    color: "#7A857D",
    marginTop: 6,
    lineHeight: 19,
  },

  card: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    padding: 25,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#EAECE5",
    shadowColor: "#294C3B",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.09,
    shadowRadius: 22,
    elevation: 6,
  },

  cardTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: "#294C3B",
  },

  cardSubtitle: {
    fontSize: 13,
    color: "#879189",
    marginTop: 7,
    marginBottom: 20,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#405448",
    marginBottom: 9,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E4E9E3",
    borderRadius: 13,
    paddingHorizontal: 13,
    marginBottom: 10,
    backgroundColor: "#F9FAF7",
  },

  input: {
    flex: 1,
    paddingVertical: 15,
    paddingHorizontal: 11,
    fontSize: 14,
    color: "#294C3B",
  },

  loginButton: {
    flexDirection: "row",
    backgroundColor: "#294C3B",
    paddingVertical: 16,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 8,
  },

  loginText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 14,
    letterSpacing: 1.2,
  },

  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 25,
  },

  registerLabel: {
    color: "#7A857D",
    fontSize: 13,
  },

  registerText: {
    color: "#294C3B",
    fontWeight: "800",
    fontSize: 14,
  },

  forgotPasswordContainer: {
    alignItems: "flex-end",
    marginTop: -10,
    marginBottom: 20,

  },

  forgotPasswordText: {
    color: "#294C3B",
    fontSize: 13,
    fontWeight: "700",
  },

  footer: {
    textAlign: "center",
    color: "#89938B",
    fontSize: 12,
    marginTop: 16,
  },

});
