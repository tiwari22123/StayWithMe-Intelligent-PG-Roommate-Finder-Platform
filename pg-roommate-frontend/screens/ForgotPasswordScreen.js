
import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import API from "../services/api";

export default function ForgotPasswordScreen({ navigation }) {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const handleForgotPassword = async () => {
        console.log("Generate Reset Link button clicked");
        if (!email.trim()) {
            Alert.alert("Error", "Please enter your email address");
            return;
        }

        try {
            setLoading(true);

            const response = await API.post("/auth/forgot-password", {
                email: email.trim().toLowerCase(),
            });
            console.log("Forgot Password Response:", response.data);
            console.log("Showing reset success alert");

            Alert.alert(
                "Reset Link Generated",
                "Your password reset link has been generated. Continue to create a new password.",
                [
                    {
                        text: "OK",
                        onPress: () => {
                            console.log("OK clicked. Navigating to ResetPassword");

                            const resetToken = response.data.resetLink.split("/").pop();

                            navigation.navigate("ResetPassword", {
                                token: resetToken,
                            });
                        },
                    },
                ]
            );
        } catch (error) {
            console.log("Forgot Password Error:", error.response?.data || error.message);

            Alert.alert(
                "Error",
                error.response?.data?.message || "Unable to generate reset link"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.iconCircle}>
                <Ionicons name="lock-open-outline" size={35} color="#FFFFFF" />
            </View>

            <Text style={styles.title}>Forgot Password?</Text>

            <Text style={styles.subtitle}>
                Enter your registered email address to generate a password reset link.
            </Text>

            <View style={styles.card}>
                <Text style={styles.label}>Email Address</Text>

                <View style={styles.inputContainer}>
                    <Ionicons name="mail-outline" size={21} color="#718078" />

                    <TextInput
                        style={styles.input}
                        placeholder="Enter your registered email"
                        placeholderTextColor="#A0AAA3"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                </View>

                <TouchableOpacity
                    style={styles.button}
                    onPress={handleForgotPassword}
                    disabled={loading}
                    activeOpacity={0.85}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.buttonText}>GENERATE RESET LINK</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.navigate("Login")}
                >
                    <Ionicons name="arrow-back" size={17} color="#294C3B" />
                    <Text style={styles.backText}>Back to Login</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F3EC",
        justifyContent: "center",
        alignItems: "center",
        padding: 22,
    },

    iconCircle: {
        width: 70,
        height: 70,
        borderRadius: 22,
        backgroundColor: "#294C3B",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 22,
    },

    title: {
        fontSize: 27,
        fontWeight: "800",
        color: "#294C3B",
        marginBottom: 10,
    },

    subtitle: {
        fontSize: 14,
        color: "#78847B",
        textAlign: "center",
        lineHeight: 21,
        maxWidth: 400,
        marginBottom: 25,
    },

    card: {
        width: "100%",
        maxWidth: 480,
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
        marginBottom: 22,
        backgroundColor: "#F9FAF7",
    },

    input: {
        flex: 1,
        paddingVertical: 15,
        paddingHorizontal: 11,
        fontSize: 14,
        color: "#294C3B",
    },

    button: {
        backgroundColor: "#294C3B",
        paddingVertical: 16,
        borderRadius: 13,
        alignItems: "center",
        justifyContent: "center",
    },

    buttonText: {
        color: "#FFFFFF",
        fontWeight: "800",
        fontSize: 13,
        letterSpacing: 1,
    },

    backButton: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 24,
        gap: 7,
    },

    backText: {
        color: "#294C3B",
        fontWeight: "700",
        fontSize: 14,
    },
});
