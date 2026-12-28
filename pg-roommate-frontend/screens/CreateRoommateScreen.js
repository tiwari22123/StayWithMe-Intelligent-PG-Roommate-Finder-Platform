import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

export default function CreateRoommateScreen({ navigation }) {
    const [name, setName] = useState("");
    const [age, setAge] = useState("");
    const [gender, setGender] = useState("");
    const [city, setCity] = useState("");
    const [occupation, setOccupation] = useState("");
    const [budget, setBudget] = useState("");
    const [preferredLocation, setPreferredLocation] = useState("");
    const [lifestyle, setLifestyle] = useState("");
    const [description, setDescription] = useState("");

    const createProfile = async () => {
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
                "http://localhost:5000/api/roommate/add",
                {
                    method: "POST",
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

            console.log("CREATE ROOMMATE:", data);

            if (response.ok) {
                Alert.alert(
                    "Success 🎉",
                    "Your roommate profile has been created!"
                );

                navigation.navigate("Roommates");
            } else {
                Alert.alert(
                    "Error",
                    data.message || "Could not create profile"
                );
            }
        } catch (error) {
            console.log("CREATE ROOMMATE ERROR:", error);

            Alert.alert("Error", "Could not connect to backend");
        }
    };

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

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
        >
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.iconCircle}>
                    <Text style={styles.headerIcon}>👤</Text>
                </View>

                <Text style={styles.heading}>
                    Create Your Profile
                </Text>

                <Text style={styles.subtitle}>
                    Tell others about yourself and find a compatible
                    roommate who matches your lifestyle.
                </Text>
            </View>

            {/* Form */}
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

                <View style={styles.sectionDivider} />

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

                <View style={styles.sectionDivider} />

                <Text style={styles.sectionTitle}>
                    Lifestyle & About You
                </Text>

                {renderInput(
                    "Lifestyle",
                    "e.g. Non-smoker, clean and quiet",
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

                <TouchableOpacity
                    style={styles.createButton}
                    onPress={createProfile}
                    activeOpacity={0.85}
                >
                    <Text style={styles.createText}>
                        Create My Profile
                    </Text>
                    <Text style={styles.buttonArrow}> → </Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.footerText}>
                Find a place. Find your people.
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
        fontSize: 27,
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
        marginBottom: 8,
        marginTop: 5,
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

    sectionDivider: {
        height: 1,
        backgroundColor: "#ECEEE7",
        marginVertical: 24,
    },

    requiredNote: {
        fontSize: 12,
        color: "#858B82",
        marginTop: 20,
    },

    createButton: {
        backgroundColor: "#294C3B",
        padding: 17,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        marginTop: 15,
        elevation: 3,
    },

    createText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "bold",
    },

    buttonArrow: {
        color: "#FFFFFF",
        fontSize: 19,
        fontWeight: "bold",
    },

    footerText: {
        textAlign: "center",
        color: "#899184",
        fontSize: 13,
        marginTop: 5,
    },
});
