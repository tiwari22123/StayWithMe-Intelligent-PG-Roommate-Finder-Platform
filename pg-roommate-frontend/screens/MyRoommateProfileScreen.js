
import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    Alert,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

export default function MyRoommateProfileScreen({ navigation }) {
    const [loading, setLoading] = useState(true);

    const [name, setName] = useState("");
    const [age, setAge] = useState("");
    const [gender, setGender] = useState("");
    const [city, setCity] = useState("");
    const [occupation, setOccupation] = useState("");
    const [budget, setBudget] = useState("");
    const [preferredLocation, setPreferredLocation] = useState("");
    const [lifestyle, setLifestyle] = useState("");
    const [description, setDescription] = useState("");

    // GET MY PROFILE
    const fetchMyProfile = async () => {
        try {
            const token = await AsyncStorage.getItem("token");

            if (!token) {
                Alert.alert("Login Required", "Please login again.");
                navigation.replace("Login");
                return;
            }

            const response = await fetch(
                "http://localhost:5000/api/roommate/my-profile",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            console.log("MY PROFILE:", data);

            if (response.ok) {
                setName(data.name || "");
                setAge(data.age ? String(data.age) : "");
                setGender(data.gender || "");
                setCity(data.city || "");
                setOccupation(data.occupation || "");
                setBudget(data.budget ? String(data.budget) : "");
                setPreferredLocation(data.preferredLocation || "");
                setLifestyle(data.lifestyle || "");
                setDescription(data.description || "");
            } else {
                Alert.alert(
                    "Error",
                    data.message || "Could not load profile"
                );
            }
        } catch (error) {
            console.log("PROFILE ERROR:", error);
            Alert.alert("Error", "Could not connect to backend");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyProfile();
    }, []);

    // UPDATE PROFILE
    const updateProfile = async () => {
        if (
            name.trim() === "" ||
            age.trim() === "" ||
            gender.trim() === "" ||
            city.trim() === "" ||
            occupation.trim() === "" ||
            budget.trim() === ""
        ) {
            Alert.alert("Error", "Please fill all required fields.");
            return;
        }

        try {
            const token = await AsyncStorage.getItem("token");

            if (!token) {
                Alert.alert("Login Required", "Please login again.");
                navigation.replace("Login");
                return;
            }

            const response = await fetch(
                "http://localhost:5000/api/roommate/my-profile",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        name: name.trim(),
                        age: Number(age),
                        gender: gender.trim(),
                        city: city.trim(),
                        occupation: occupation.trim(),
                        budget: Number(budget),
                        preferredLocation: preferredLocation.trim(),
                        lifestyle: lifestyle.trim(),
                        description: description.trim(),
                    }),
                }
            );

            const data = await response.json();

            console.log("UPDATED PROFILE:", data);

            if (response.ok) {
                Alert.alert(
                    "Success 🎉",
                    "Your roommate profile has been updated!"
                );
                navigation.goBack();
            } else {
                Alert.alert(
                    "Error",
                    data.message || "Could not update profile"
                );
            }
        } catch (error) {
            console.log("UPDATE PROFILE ERROR:", error);
            Alert.alert("Error", "Could not connect to backend");
        }
    };

    // DELETE PROFILE
    const deleteProfile = async () => {
        Alert.alert(
            "Delete Profile",
            "Are you sure you want to delete your roommate profile?",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            const token =
                                await AsyncStorage.getItem("token");

                            if (!token) {
                                Alert.alert(
                                    "Login Required",
                                    "Please login again."
                                );
                                navigation.replace("Login");
                                return;
                            }

                            const response = await fetch(
                                "http://localhost:5000/api/roommate/my-profile",
                                {
                                    method: "DELETE",
                                    headers: {
                                        Authorization: `Bearer ${token}`,
                                    },
                                }
                            );

                            const data = await response.json();

                            console.log("DELETE PROFILE:", data);

                            if (response.ok) {
                                Alert.alert(
                                    "Deleted",
                                    "Your roommate profile has been deleted."
                                );
                                navigation.navigate("Roommates");
                            } else {
                                Alert.alert(
                                    "Error",
                                    data.message || "Could not delete profile"
                                );
                            }
                        } catch (error) {
                            console.log("DELETE PROFILE ERROR:", error);
                            Alert.alert(
                                "Error",
                                "Could not connect to backend"
                            );
                        }
                    },
                },
            ]
        );
    };

    // REUSABLE INPUT FIELD
    const renderInput = (
        label,
        placeholder,
        value,
        onChangeText,
        options = {}
    ) => (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>

            <TextInput
                style={[
                    styles.input,
                    options.multiline && styles.textArea,
                ]}
                placeholder={placeholder}
                placeholderTextColor="#A0A69D"
                value={value}
                onChangeText={onChangeText}
                keyboardType={options.keyboardType || "default"}
                multiline={options.multiline || false}
            />
        </View>
    );

    // LOADING SCREEN
    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#294C3B" />
                <Text style={styles.loadingText}>
                    Loading your profile...
                </Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
        >
            {/* HEADER */}
            <View style={styles.header}>
                <View style={styles.iconCircle}>
                    <Text style={styles.headerIcon}>✏️</Text>
                </View>

                <Text style={styles.heading}>
                    My Roommate Profile
                </Text>

                <Text style={styles.subtitle}>
                    Keep your information updated so others can
                    find a compatible roommate.
                </Text>
            </View>

            {/* PROFILE FORM */}
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>
                    Personal Information
                </Text>

                {renderInput(
                    "Full Name *",
                    "Enter your name",
                    name,
                    setName
                )}

                {renderInput(
                    "Age *",
                    "Enter your age",
                    age,
                    setAge,
                    { keyboardType: "numeric" }
                )}

                {renderInput(
                    "Gender *",
                    "Male / Female / Other",
                    gender,
                    setGender
                )}

                {renderInput(
                    "City *",
                    "e.g. Bhilai",
                    city,
                    setCity
                )}

                {renderInput(
                    "Occupation *",
                    "Student / Working Professional",
                    occupation,
                    setOccupation
                )}

                <View style={styles.divider} />

                <Text style={styles.sectionTitle}>
                    Accommodation Preferences
                </Text>

                {renderInput(
                    "Monthly Budget *",
                    "e.g. 7000",
                    budget,
                    setBudget,
                    { keyboardType: "numeric" }
                )}

                {renderInput(
                    "Preferred Location",
                    "e.g. Nehru Nagar",
                    preferredLocation,
                    setPreferredLocation
                )}

                <View style={styles.divider} />

                <Text style={styles.sectionTitle}>
                    Lifestyle & About You
                </Text>

                {renderInput(
                    "Lifestyle",
                    "e.g. Clean, quiet, non-smoker",
                    lifestyle,
                    setLifestyle,
                    { multiline: true }
                )}

                {renderInput(
                    "About You",
                    "Write something about yourself...",
                    description,
                    setDescription,
                    { multiline: true }
                )}

                <Text style={styles.requiredNote}>
                    * Required fields
                </Text>

                {/* UPDATE BUTTON */}
                <TouchableOpacity
                    style={styles.updateButton}
                    onPress={updateProfile}
                    activeOpacity={0.85}
                >
                    <Text style={styles.updateText}>
                        💾 Update Profile
                    </Text>
                </TouchableOpacity>

                {/* DELETE BUTTON */}
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={deleteProfile}
                    activeOpacity={0.85}
                >
                    <Text style={styles.deleteText}>
                        🗑️ Delete My Profile
                    </Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.footerText}>
                Your profile, your preferences.
            </Text>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F3EC",
    },

    content: {
        padding: 20,
        paddingBottom: 35,
    },

    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F5F3EC",
    },

    loadingText: {
        marginTop: 15,
        fontSize: 15,
        color: "#687568",
    },

    header: {
        marginTop: 10,
        marginBottom: 24,
    },

    iconCircle: {
        width: 58,
        height: 58,
        borderRadius: 18,
        backgroundColor: "#E3EADF",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 16,
    },

    headerIcon: {
        fontSize: 26,
    },

    heading: {
        fontSize: 27,
        fontWeight: "bold",
        color: "#294C3B",
    },

    subtitle: {
        fontSize: 14,
        color: "#777F75",
        marginTop: 9,
        lineHeight: 22,
    },

    card: {
        backgroundColor: "#FFFFFF",
        padding: 20,
        borderRadius: 22,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "#EAE9E1",
        elevation: 3,
    },

    sectionTitle: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#294C3B",
        marginTop: 5,
        marginBottom: 8,
    },

    field: {
        marginTop: 15,
    },

    label: {
        fontSize: 14,
        fontWeight: "600",
        color: "#465348",
        marginBottom: 8,
    },

    input: {
        borderWidth: 1,
        borderColor: "#E2E5DC",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 13,
        fontSize: 15,
        color: "#303B32",
        backgroundColor: "#FCFCFA",
    },

    textArea: {
        minHeight: 95,
        textAlignVertical: "top",
    },

    divider: {
        height: 1,
        backgroundColor: "#ECEEE7",
        marginVertical: 24,
    },

    requiredNote: {
        fontSize: 12,
        color: "#858B82",
        marginTop: 20,
    },

    updateButton: {
        backgroundColor: "#294C3B",
        padding: 17,
        borderRadius: 14,
        alignItems: "center",
        marginTop: 15,
        elevation: 3,
    },

    updateText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold",
    },

    deleteButton: {
        backgroundColor: "#FCEBE8",
        padding: 16,
        borderRadius: 14,
        alignItems: "center",
        marginTop: 14,
    },

    deleteText: {
        color: "#B83232",
        fontSize: 15,
        fontWeight: "bold",
    },

    footerText: {
        textAlign: "center",
        color: "#899184",
        fontSize: 13,
        marginTop: 5,
    },
});
