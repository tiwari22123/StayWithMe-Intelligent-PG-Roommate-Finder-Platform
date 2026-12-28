
import React from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
} from "react-native";

export default function RoommateDetailsScreen({
    route,
    navigation,
}) {
    const { roommate } = route.params;

    const handleContact = () => {
        console.log("Contact Roommate button clicked");
        console.log("Roommate object:", roommate);

        const receiverId =
            roommate?.receiverId ||
            (typeof roommate?.user === "object"
                ? roommate?.user?._id
                : roommate?.user) ||
            roommate?.userId;

        console.log("Receiver ID:", receiverId);

        if (!receiverId) {
            Alert.alert(
                "Chat unavailable",
                "This roommate profile has no linked user account."
            );
            return;
        }

        navigation.navigate("Chat", {
            roommate: {
                ...roommate,
                receiverId,
            },
        });
    };

    const InfoCard = ({ title, children }) => (
        <View style={styles.card}>
            <Text style={styles.cardTitle}>{title}</Text>
            {children}
        </View>
    );

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >
            {/* Profile Header */}
            <View style={styles.headerCard}>
                <View style={styles.avatarCircle}>
                    <Text style={styles.avatar}>
                        {roommate.name?.charAt(0)?.toUpperCase() || "R"}
                    </Text>
                </View>

                <Text style={styles.name}>
                    {roommate.name || "Roommate"}
                </Text>

                <Text style={styles.location}>
                    📍 {roommate.city || "Location not specified"}
                </Text>

                <View style={styles.profileBadge}>
                    <Text style={styles.profileBadgeText}>
                        ROOMMATE PROFILE
                    </Text>
                </View>
            </View>

            {/* Basic Information */}
            <InfoCard title="Basic Information">
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Age</Text>
                    <Text style={styles.infoValue}>
                        {roommate.age || "Not specified"}
                    </Text>
                </View>

                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Gender</Text>
                    <Text style={styles.infoValue}>
                        {roommate.gender || "Not specified"}
                    </Text>
                </View>

                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Occupation</Text>
                    <Text style={styles.infoValue}>
                        {roommate.occupation || "Not specified"}
                    </Text>
                </View>
            </InfoCard>

            {/* Budget */}
            <InfoCard title="Monthly Budget">
                <Text style={styles.budget}>
                    ₹{roommate.budget || "Not specified"}
                </Text>
                <Text style={styles.smallText}>
                    Preferred monthly accommodation budget
                </Text>
            </InfoCard>

            {/* Preferred Location */}
            <InfoCard title="Preferred Location">
                <Text style={styles.description}>
                    📍 {roommate.preferredLocation || "Not specified"}
                </Text>
            </InfoCard>

            {/* Lifestyle */}
            <InfoCard title="Lifestyle">
                <Text style={styles.description}>
                    {roommate.lifestyle || "Not specified"}
                </Text>
            </InfoCard>

            {/* About */}
            <InfoCard title="About">
                <Text style={styles.description}>
                    {roommate.description ||
                        "No description available."}
                </Text>
            </InfoCard>

            {/* Contact */}
            <TouchableOpacity
                style={styles.contactButton}
                onPress={handleContact}
                activeOpacity={0.85}
            >
                <Text style={styles.contactIcon}>💬</Text>
                <Text style={styles.contactText}>
                    Contact Roommate
                </Text>
            </TouchableOpacity>

            {/* Back */}
            <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
                activeOpacity={0.8}
            >
                <Text style={styles.backText}>
                    ← Back to Roommates
                </Text>
            </TouchableOpacity>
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

    headerCard: {
        backgroundColor: "#294C3B",
        paddingVertical: 32,
        paddingHorizontal: 20,
        borderRadius: 24,
        alignItems: "center",
        marginBottom: 22,
        elevation: 5,
    },

    avatarCircle: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: "#E8EDE5",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 15,
        borderWidth: 3,
        borderColor: "#B7C8B7",
    },

    avatar: {
        fontSize: 38,
        fontWeight: "bold",
        color: "#294C3B",
    },

    name: {
        fontSize: 27,
        fontWeight: "bold",
        color: "#FFFFFF",
        textAlign: "center",
    },

    location: {
        fontSize: 15,
        color: "#E0E8DF",
        marginTop: 9,
    },

    profileBadge: {
        backgroundColor: "#3E6650",
        paddingHorizontal: 15,
        paddingVertical: 7,
        borderRadius: 20,
        marginTop: 16,
    },

    profileBadgeText: {
        color: "#FFFFFF",
        fontSize: 10,
        fontWeight: "bold",
        letterSpacing: 1.2,
    },

    card: {
        backgroundColor: "#FFFFFF",
        padding: 20,
        borderRadius: 18,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: "#EAE9E1",
        elevation: 2,
    },

    cardTitle: {
        fontSize: 17,
        fontWeight: "bold",
        color: "#294C3B",
        marginBottom: 16,
    },

    infoRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0EA",
    },

    infoLabel: {
        fontSize: 15,
        color: "#777D76",
    },

    infoValue: {
        fontSize: 15,
        fontWeight: "600",
        color: "#303B32",
        maxWidth: "60%",
        textAlign: "right",
    },

    budget: {
        fontSize: 29,
        fontWeight: "bold",
        color: "#294C3B",
    },

    smallText: {
        fontSize: 13,
        color: "#858B82",
        marginTop: 5,
    },

    description: {
        fontSize: 15,
        color: "#555E55",
        lineHeight: 24,
    },

    contactButton: {
        backgroundColor: "#294C3B",
        padding: 17,
        borderRadius: 15,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        marginTop: 8,
        elevation: 3,
    },

    contactIcon: {
        fontSize: 18,
        marginRight: 10,
    },

    contactText: {
        color: "#FFFFFF",
        fontSize: 17,
        fontWeight: "bold",
    },

    backButton: {
        backgroundColor: "#E6E9DF",
        padding: 16,
        borderRadius: 15,
        alignItems: "center",
        marginTop: 14,
    },

    backText: {
        color: "#294C3B",
        fontSize: 15,
        fontWeight: "bold",
    },
});
