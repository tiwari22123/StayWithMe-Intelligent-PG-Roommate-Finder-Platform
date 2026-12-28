
import React, { useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

// Alert function for web and mobile
const showAlert = (title, message) => {
  if (Platform.OS === "web") {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

// Email validation function
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!password) return "";

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return "Weak";
    if (score <= 4) return "Medium";

    return "Strong";
  };

  // Registration function
  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      showAlert("Missing Fields", "Please fill in all fields.");
      return;
    }

    if (name.trim().length < 2) {
      showAlert("Invalid Name", "Name must contain at least 2 characters.");
      return;
    }

    if (!/^[a-zA-Z\s]+$/.test(name.trim())) {
      showAlert(
        "Invalid Name",
        "Name should contain only letters and spaces."
      );
      return;
    }

    if (!isValidEmail(email.trim())) {
      showAlert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      showAlert(
        "Weak Password",
        "Password must contain at least 6 characters."
      );
      return;
    }

    if (!confirmPassword.trim()) {
      showAlert(
        "Missing Confirmation",
        "Please confirm your password."
      );
      return;
    }

    if (password !== confirmPassword) {
      showAlert(
        "Password Mismatch",
        "Passwords do not match. Please try again."
      );
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        showAlert("Success", "Registration successful!");
        navigation.navigate("Login");
      } else {
        showAlert(
          "Registration Failed",
          data.message || "Something went wrong."
        );
      }
    } catch (error) {
      console.log("REGISTER ERROR:", error);

      showAlert(
        "Error",
        "Unable to connect to server."
      );
    }
  };

  const passwordStrength = getPasswordStrength();

  const strengthColor =
    passwordStrength === "Weak"
      ? "#D9534F"
      : passwordStrength === "Medium"
        ? "#D99A28"
        : "#2E8B57";

  const strengthWidth =
    passwordStrength === "Weak"
      ? "33%"
      : passwordStrength === "Medium"
        ? "66%"
        : "100%";

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Ionicons name="home" size={34} color="#FFFFFF" />
          </View>

          <Text style={styles.logo}>StayWithMe</Text>

          <Text style={styles.tagline}>
            Find a place. Feel at home.
          </Text>
        </View>

        {/* Heading */}
        <View style={styles.headingContainer}>
          <Text style={styles.title}>Create Account</Text>

          <Text style={styles.subtitle}>
            Join StayWithMe and find your perfect place to stay.
          </Text>
        </View>

        {/* Registration Form */}
        <View style={styles.form}>
          <Text style={styles.formTitle}>Get Started</Text>

          <Text style={styles.formSubtitle}>
            Create your account with a few details.
          </Text>

          {/* Full Name */}
          <Text style={styles.label}>Full Name</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="person-outline"
              size={21}
              color="#718078"
            />

            <TextInput
              placeholder="Enter your name"
              placeholderTextColor="#A0AAA3"
              style={styles.input}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>

          {/* Email Address */}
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

          {/* Password */}
          <Text style={styles.label}>Password</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={21}
              color="#718078"
            />

            <TextInput
              placeholder="Create a password"
              placeholderTextColor="#A0AAA3"
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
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

          {/* Password Strength Indicator */}
          {password.length > 0 && (
            <View style={styles.strengthContainer}>
              <View style={styles.strengthHeader}>
                <Text style={styles.strengthLabel}>
                  Password Strength
                </Text>

                <Text
                  style={[
                    styles.strengthValue,
                    { color: strengthColor },
                  ]}
                >
                  {passwordStrength}
                </Text>
              </View>

              <View style={styles.strengthBarBackground}>
                <View
                  style={[
                    styles.strengthBar,
                    {
                      width: strengthWidth,
                      backgroundColor: strengthColor,
                    },
                  ]}
                />
              </View>
            </View>
          )}

          {/* Confirm Password */}
          <Text style={styles.label}>Confirm Password</Text>

          <View style={styles.inputContainer}>
            <Ionicons
              name="lock-closed-outline"
              size={21}
              color="#718078"
            />

            <TextInput
              placeholder="Re-enter your password"
              placeholderTextColor="#A0AAA3"
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <TouchableOpacity
              onPress={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
            >
              <Ionicons
                name={
                  showConfirmPassword
                    ? "eye-off-outline"
                    : "eye-outline"
                }
                size={21}
                color="#718078"
              />
            </TouchableOpacity>
          </View>

          {/* Register Button */}
          <TouchableOpacity
            style={styles.button}
            onPress={handleRegister}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>
              CREATE ACCOUNT
            </Text>

            <Ionicons
              name="arrow-forward"
              size={20}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          {/* Login Link */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginLabel}>
              Already have an account?
            </Text>

            <TouchableOpacity
              onPress={() => navigation.navigate("Login")}
            >
              <Text style={styles.loginText}> Login</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          Your journey to a comfortable stay starts here.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F3EC",
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 20,
    paddingVertical: 25,
  },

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

  tagline: {
    fontSize: 13,
    color: "#78847B",
    marginTop: 7,
    letterSpacing: 0.5,
  },

  headingContainer: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    marginBottom: 16,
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

  form: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    padding: 25,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#EAECE5",
    shadowColor: "#294C3B",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.09,
    shadowRadius: 20,
    elevation: 5,
  },

  formTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: "#294C3B",
  },

  formSubtitle: {
    fontSize: 13,
    color: "#879189",
    marginTop: 6,
    marginBottom: 20,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#405448",
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E4E9E3",
    borderRadius: 13,
    paddingHorizontal: 13,
    marginBottom: 17,
    backgroundColor: "#F9FAF7",
  },

  input: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 11,
    fontSize: 14,
    color: "#294C3B",
  },

  strengthContainer: {
    marginTop: -7,
    marginBottom: 17,
  },

  strengthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  strengthLabel: {
    fontSize: 12,
    color: "#718078",
    fontWeight: "600",
  },

  strengthValue: {
    fontSize: 12,
    fontWeight: "800",
  },

  strengthBarBackground: {
    height: 6,
    backgroundColor: "#E8ECE7",
    borderRadius: 10,
    overflow: "hidden",
  },

  strengthBar: {
    height: 6,
    borderRadius: 10,
  },

  button: {
    flexDirection: "row",
    backgroundColor: "#294C3B",
    height: 53,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 7,
    marginBottom: 5,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 1,
  },

  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },

  loginLabel: {
    color: "#7A857D",
    fontSize: 13,
  },

  loginText: {
    color: "#294C3B",
    fontWeight: "800",
    fontSize: 14,
  },

  footer: {
    textAlign: "center",
    color: "#89938B",
    fontSize: 12,
    marginTop: 17,
  },
});
