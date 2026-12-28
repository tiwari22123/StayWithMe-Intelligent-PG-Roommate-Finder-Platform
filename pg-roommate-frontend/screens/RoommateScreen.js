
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

export default function RoommateScreen({ navigation }) {
  const [roommates, setRoommates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("");

  // Get all roommates
  const fetchRoommates = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/roommate/all"
      );

      const data = await response.json();

      if (response.ok) {
        setRoommates(data);
      } else {
        Alert.alert(
          "Error",
          data.message || "Unable to fetch roommates"
        );
      }
    } catch (error) {
      console.log("ROOMMATE FETCH ERROR:", error);

      Alert.alert(
        "Error",
        "Could not connect to backend"
      );
    } finally {
      setLoading(false);
    }
  };

  // Search roommates by city
  const searchRoommates = async () => {
    if (city.trim() === "") {
      fetchRoommates();
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `http://localhost:5000/api/roommate/search?city=${encodeURIComponent(
          city.trim()
        )}`
      );

      const data = await response.json();

      if (response.ok) {
        setRoommates(data);
      } else {
        Alert.alert(
          "Error",
          data.message || "Search failed"
        );
      }
    } catch (error) {
      console.log("ROOMMATE SEARCH ERROR:", error);

      Alert.alert(
        "Error",
        "Could not connect to backend"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoommates();
  }, []);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.eyebrow}>FIND YOUR MATCH</Text>

        <Text style={styles.heading}>
          Meet Your Future Roommate
        </Text>

        <Text style={styles.subtitle}>
          Find someone compatible to share your space and
          make everyday living better.
        </Text>
      </View>

      {/* Profile Actions */}
      <Text style={styles.sectionTitle}>Your Profile</Text>

      <TouchableOpacity
        style={styles.createProfileButton}
        onPress={() => navigation.navigate("CreateRoommate")}
      >
        <View style={styles.actionIconBox}>
          <Text style={styles.actionIcon}>＋</Text>
        </View>

        <View style={styles.actionContent}>
          <Text style={styles.createProfileText}>
            Create Roommate Profile
          </Text>
          <Text style={styles.actionSubtitle}>
            Let others discover you
          </Text>
        </View>

        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.myProfileButton}
        onPress={() => navigation.navigate("MyRoommateProfile")}
      >
        <View style={styles.actionIconBox}>
          <Text style={styles.actionIcon}>✎</Text>
        </View>

        <View style={styles.actionContent}>
          <Text style={styles.myProfileText}>
            Edit My Profile
          </Text>
          <Text style={styles.actionSubtitle}>
            Update your preferences
          </Text>
        </View>

        <Text style={styles.arrow}>→</Text>
      </TouchableOpacity>

      {/* Search */}
      <View style={styles.searchSection}>
        <Text style={styles.sectionTitle}>
          Explore Roommates
        </Text>

        <Text style={styles.searchSubtitle}>
          Search people in your preferred city.
        </Text>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            placeholder="Search by city..."
            placeholderTextColor="#92978F"
            style={styles.searchInput}
            value={city}
            onChangeText={setCity}
            onSubmitEditing={searchRoommates}
          />

          <TouchableOpacity
            style={styles.searchButton}
            onPress={searchRoommates}
          >
            <Text style={styles.searchText}>Search</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Loading */}
      {loading && (
        <ActivityIndicator
          size="large"
          color="#294C3B"
          style={styles.loader}
        />
      )}

      {/* No Data */}
      {!loading && roommates.length === 0 && (
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataEmoji}>♧</Text>

          <Text style={styles.noData}>
            No roommates found
          </Text>

          <Text style={styles.noDataSubtitle}>
            Try another city or check back later.
          </Text>
        </View>
      )}

      {/* Roommate Cards */}
      {!loading &&
        roommates.map((roommate) => (
          <View key={roommate._id} style={styles.card}>
            {/* Profile Header */}
            <View style={styles.profileHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {roommate.name
                    ? roommate.name.charAt(0).toUpperCase()
                    : "R"}
                </Text>
              </View>

              <View style={styles.profileInfo}>
                <Text style={styles.name}>
                  {roommate.name}
                </Text>

                <Text style={styles.city}>
                  📍 {roommate.city}
                </Text>
              </View>
            </View>

            <View style={styles.separator} />

            {/* Basic Information */}
            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>AGE</Text>
                <Text style={styles.detailValue}>
                  {roommate.age}
                </Text>
              </View>

              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>GENDER</Text>
                <Text style={styles.detailValue}>
                  {roommate.gender}
                </Text>
              </View>

              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>OCCUPATION</Text>
                <Text style={styles.detailValue}>
                  {roommate.occupation}
                </Text>
              </View>
            </View>

            {/* Budget */}
            <View style={styles.budgetBox}>
              <View>
                <Text style={styles.budgetLabel}>
                  Monthly Budget
                </Text>

                <Text style={styles.budget}>
                  ₹{roommate.budget}
                </Text>
              </View>

              <Text style={styles.budgetIcon}>₹</Text>
            </View>

            {/* Preferred Location */}
            {roommate.preferredLocation && (
              <Text style={styles.preferredLocation}>
                Preferred area: {roommate.preferredLocation}
              </Text>
            )}

            {/* View Profile */}
            <TouchableOpacity
              style={styles.detailsButton}
              onPress={() => {
                navigation.navigate("RoommateDetails", {
                  roommate: roommate,
                });
              }}
            >
              <Text style={styles.detailsText}>
                View Profile →
              </Text>
            </TouchableOpacity>
          </View>
        ))}

      <Text style={styles.footer}>
        Good spaces start with good people.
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
    backgroundColor: "#294C3B",
    padding: 23,
    borderRadius: 21,
    marginBottom: 27,
  },

  eyebrow: {
    color: "#D8C8A6",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 3,
    marginBottom: 12,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
    lineHeight: 33,
  },

  subtitle: {
    color: "#D7E0D8",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 10,
  },

  sectionTitle: {
    color: "#253D30",
    fontSize: 20,
    fontWeight: "bold",
  },

  createProfileButton: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: "#E8E5DA",
  },

  myProfileButton: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 27,
    borderWidth: 1,
    borderColor: "#E8E5DA",
  },

  actionIconBox: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: "#E8EEE6",
    justifyContent: "center",
    alignItems: "center",
  },

  actionIcon: {
    color: "#294C3B",
    fontSize: 25,
    fontWeight: "bold",
  },

  actionContent: {
    flex: 1,
    marginLeft: 13,
  },

  createProfileText: {
    color: "#294C3B",
    fontSize: 15,
    fontWeight: "bold",
  },

  myProfileText: {
    color: "#294C3B",
    fontSize: 15,
    fontWeight: "bold",
  },

  actionSubtitle: {
    color: "#85877F",
    fontSize: 12,
    marginTop: 5,
  },

  arrow: {
    color: "#294C3B",
    fontSize: 22,
    marginLeft: 8,
  },

  searchSection: {
    marginBottom: 22,
  },

  searchSubtitle: {
    color: "#85877F",
    fontSize: 13,
    marginTop: 6,
    marginBottom: 14,
  },

  searchBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 7,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E7E5DB",
  },

  searchIcon: {
    color: "#647568",
    fontSize: 25,
    paddingHorizontal: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#293D30",
    paddingVertical: 11,
  },

  searchButton: {
    backgroundColor: "#294C3B",
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 11,
  },

  searchText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 13,
  },

  loader: {
    marginVertical: 25,
  },

  noDataContainer: {
    backgroundColor: "#FFFFFF",
    padding: 30,
    borderRadius: 18,
    alignItems: "center",
    marginTop: 15,
    borderWidth: 1,
    borderColor: "#E8E5DA",
  },

  noDataEmoji: {
    color: "#294C3B",
    fontSize: 43,
    marginBottom: 12,
  },

  noData: {
    fontSize: 19,
    color: "#294C3B",
    fontWeight: "bold",
  },

  noDataSubtitle: {
    fontSize: 13,
    color: "#85877F",
    marginTop: 7,
    textAlign: "center",
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 19,
    marginBottom: 17,
    borderWidth: 1,
    borderColor: "#E8E5DA",
    elevation: 3,
    shadowColor: "#000000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: "#DDE6DA",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#294C3B",
    fontSize: 23,
    fontWeight: "bold",
  },

  profileInfo: {
    marginLeft: 13,
    flex: 1,
  },

  name: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#294C3B",
  },

  city: {
    fontSize: 13,
    color: "#68786A",
    marginTop: 6,
  },

  separator: {
    height: 1,
    backgroundColor: "#EEECE4",
    marginVertical: 17,
  },

  detailsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },

  detailItem: {
    flex: 1,
  },

  detailLabel: {
    color: "#92948B",
    fontSize: 9,
    fontWeight: "bold",
    letterSpacing: 1,
    marginBottom: 6,
  },

  detailValue: {
    color: "#344B3A",
    fontSize: 13,
    fontWeight: "600",
  },

  budgetBox: {
    backgroundColor: "#EEF2E9",
    padding: 14,
    borderRadius: 13,
    marginTop: 17,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  budgetLabel: {
    color: "#68786A",
    fontSize: 11,
  },

  budget: {
    color: "#294C3B",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 4,
  },

  budgetIcon: {
    color: "#294C3B",
    fontSize: 24,
    fontWeight: "bold",
  },

  preferredLocation: {
    color: "#68786A",
    fontSize: 13,
    marginTop: 14,
  },

  detailsButton: {
    backgroundColor: "#294C3B",
    padding: 14,
    borderRadius: 11,
    alignItems: "center",
    marginTop: 17,
  },

  detailsText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  footer: {
    textAlign: "center",
    color: "#92948B",
    fontSize: 12,
    marginTop: 12,
  },
});
