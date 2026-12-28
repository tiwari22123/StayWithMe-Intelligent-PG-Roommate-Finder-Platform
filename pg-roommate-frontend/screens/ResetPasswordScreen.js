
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

export default function ResetPasswordScreen({ route, navigation }) {
    const { token } = route.params || {};

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleResetPassword = async () => {
        console.log("Reset Password button clicked");
        if (!password || !confirmPassword) {
            Alert.alert("Error", "Please fill in both password fields");
            return;
        }

        if (password.length < 6) {
            Alert.alert("Error", "Password must be at least 6 characters");
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert("Error", "Passwords do not match");
            return;
        }

        if (!token) {
            Alert.alert("Error", "Reset token is missing. Please request a new link.");
            return;
        }

        try {
            setLoading(true);

            const response = await API.post(
                `/auth/reset-password/${token}`,
                { password }
            );
            console.log("Reset Password Response:", response.data);

            Alert.alert(
                "Success",
                response.data.message,
                [
                    {
                        text: "Go to Login",
                        onPress: () => navigation.navigate("Login"),
                    },
                ]
            );
        } catch (error) {
            console.log(
                "Reset Password Error:",
                error.response?.data || error.message
            );
            Alert.alert(
                "Error",
                error.response?.data?.message || "Unable to reset password"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.iconCircle}>
                <Ionicons name="lock-closed-outline" size={35} color="#FFFFFF" />
            </View>

            <Text style={styles.title}>Create New Password</Text>

            <Text style={styles.subtitle}>
                Enter your new password below to secure your StayWithMe account.
            </Text>

            <View style={styles.card}>
                <Text style={styles.label}>New Password</Text>

                <View style={styles.inputContainer}>
                    <Ionicons name="lock-closed-outline" size={21} color="#718078" />

                    <TextInput
                        style={styles.input}
                        placeholder="Enter new password"
                        placeholderTextColor="#A0AAA3"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                    />

                    <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                    >
                        <Ionicons
                            name={showPassword ? "eye-off-outline" : "eye-outline"}
                            size={21}
                            color="#718078"
                        />
                    </TouchableOpacity>
                </View>

                <Text style={styles.label}>Confirm Password</Text>

                <View style={styles.inputContainer}>
                    <Ionicons name="lock-closed-outline" size={21} color="#718078" />

                    <TextInput
                        style={styles.input}
                        placeholder="Confirm new password"
                        placeholderTextColor="#A0AAA3"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry={!showPassword}
                    />
                </View>

                <TouchableOpacity
                    style={styles.button}
                    onPress={handleResetPassword}
                    disabled={loading}
                    activeOpacity={0.85}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.buttonText}>RESET PASSWORD</Text>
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
        fontSize: 26,
        fontWeight: "800",
        color: "#294C3B",
        marginBottom: 10,
        textAlign: "center",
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
        marginBottom: 20,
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
        marginTop: 5,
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
