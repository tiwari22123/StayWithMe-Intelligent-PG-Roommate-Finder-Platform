import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";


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

export default function HomeScreen({ navigation }) {
  const [pgs, setPgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("");
  const [userName, setUserName] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  const loadUserName = async () => {
    try {
      const savedName = await AsyncStorage.getItem("userName");
      setUserName(savedName || "User");
    } catch (error) {
      console.log("NAME ERROR:", error);
    }
  };
  // Get total unread message count
  const fetchUnreadCount = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        setUnreadCount(0);
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/messages/unread/count",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setUnreadCount(data.unreadCount || 0);
      } else {
        console.log("UNREAD COUNT ERROR:", data.message);
      }
    } catch (error) {
      console.log("UNREAD COUNT FETCH ERROR:", error);
    }
  };
  // Get all PGs
  const fetchPGs = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/pg/all"
      );

      const data = await response.json();

      if (response.ok) {
        setPgs(data);
      } else {
        Alert.alert("Error", data.message || "Unable to fetch PGs");
      }
    } catch (error) {
      console.log("FETCH ERROR:", error);
      Alert.alert("Error", "Could not connect to backend");
    } finally {
      setLoading(false);
    }
  };

  // Search PG by city
  const searchPG = async () => {
    if (city.trim() === "") {
      fetchPGs();
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `http://localhost:5000/api/pg/search?city=${encodeURIComponent(city.trim())}`
      );

      const data = await response.json();

      if (response.ok) {
        setPgs(data);
      } else {
        Alert.alert("Error", data.message || "Search failed");
      }
    } catch (error) {
      console.log("SEARCH ERROR:", error);
      Alert.alert("Error", "Could not connect to backend");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPGs();
    loadUserName();
    fetchUnreadCount();

    const unsubscribe = navigation.addListener("focus", () => {
      fetchUnreadCount();
      fetchPGs();
    });

    return unsubscribe;
  }, [navigation]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>StayWithMe</Text>
          <Text style={styles.welcome}>
            Welcome back, {userName} 👋
          </Text>
          <Text style={styles.subtitle}>
            Find a place that feels like home.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.profileCircle}
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={styles.profileInitial}>
            {userName.charAt(0).toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Section */}
      <View style={styles.searchSection}>
        <Text style={styles.heading}>Find your perfect stay</Text>
        <Text style={styles.searchSubtitle}>
          Explore comfortable PGs in your preferred city.
        </Text>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            placeholder="Search by city..."
            placeholderTextColor="#92978F"
            style={styles.searchInput}
            value={city}
            onChangeText={setCity}
            onSubmitEditing={searchPG}
          />

          <TouchableOpacity
            style={styles.searchButton}
            onPress={searchPG}
          >
            <Text style={styles.searchButtonText}>Search</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Explore</Text>

      <View style={styles.actionRow}>
        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate("Favorites")}
        >
          <Text style={styles.actionIcon}>♡</Text>
          <Text style={styles.actionTitle}>Favorites</Text>
          <Text style={styles.actionSubtitle}>Saved places</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate("Roommates")}
        >
          <View style={styles.roommateCardTop}>
            <Text style={styles.actionIcon}>♧</Text>

            {unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadBadgeText}>
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.actionTitle}>Roommates</Text>
          <Text style={styles.actionSubtitle}>Find your match</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => navigation.navigate("AddPG")}
        >
          <Text style={styles.actionIcon}>＋</Text>
          <Text style={styles.actionTitle}>Add PG</Text>
          <Text style={styles.actionSubtitle}>List your property</Text>
        </TouchableOpacity>
      </View>

      {/* PG Listings */}
      <View style={styles.listingHeader}>
        <View>
          <Text style={styles.sectionTitle}>Available PGs</Text>
          <Text style={styles.listingSubtitle}>
            Places you might love
          </Text>
        </View>

        <Text style={styles.listingCount}>
          {pgs.length} found
        </Text>
      </View>

      {loading && (
        <ActivityIndicator
          size="large"
          color="#294C3B"
          style={styles.loader}
        />
      )}

      {!loading && pgs.length === 0 && (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>⌂</Text>
          <Text style={styles.emptyTitle}>No PGs found</Text>
          <Text style={styles.emptyText}>
            Try searching with another city.
          </Text>
        </View>
      )}

      {!loading &&
        pgs.map((pg) => (
          <View key={pg._id} style={styles.pgCard}>
            <View style={styles.pgImagePlaceholder}>
              <Text style={styles.pgImageIcon}>⌂</Text>
              <Text style={styles.pgImageLabel}>YOUR NEXT HOME</Text>
            </View>

            <View style={styles.pgInfo}>
              <Text style={styles.pgName}>{pg.title}</Text>

              <Text style={styles.cityText}>
                📍 {pg.city}
              </Text>

              <Text style={styles.address}>
                {pg.address}
              </Text>

              <View style={styles.cardBottom}>
                <View>
                  <Text style={styles.priceLabel}>Monthly rent</Text>
                  <Text style={styles.price}>₹{pg.rent}</Text>
                </View>

                <TouchableOpacity
                  style={styles.detailsButton}
                  onPress={() =>
                    navigation.navigate("PGDetails", { pg: pg })
                  }
                >
                  <Text style={styles.detailsButtonText}>
                    View Details →
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}

      {/* Logout */}
      <TouchableOpacity
        style={styles.logout}
        onPress={() => navigation.replace("Login")}
      >
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>
        Find your space. Feel at home.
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
    padding: 22,
    paddingTop: 28,
    borderRadius: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },

  brand: {
    color: "#D8C8A6",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 3,
    marginBottom: 12,
  },

  welcome: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "bold",
  },

  subtitle: {
    color: "#D7E0D8",
    fontSize: 13,
    marginTop: 7,
  },

  profileCircle: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: "#E5DCC8",
    justifyContent: "center",
    alignItems: "center",
  },

  profileInitial: {
    color: "#294C3B",
    fontSize: 20,
    fontWeight: "bold",
  },

  searchSection: {
    marginBottom: 28,
  },

  heading: {
    color: "#253D30",
    fontSize: 25,
    fontWeight: "bold",
  },

  searchSubtitle: {
    color: "#777B73",
    fontSize: 14,
    marginTop: 7,
    marginBottom: 18,
  },

  searchBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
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
    fontSize: 15,
    color: "#293D30",
    paddingVertical: 12,
  },

  searchButton: {
    backgroundColor: "#294C3B",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 11,
  },

  searchButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  sectionTitle: {
    color: "#253D30",
    fontSize: 21,
    fontWeight: "bold",
  },

  actionRow: {
    flexDirection: "row",
    gap: 13,
    marginTop: 15,
    marginBottom: 30,
  },

  actionCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 17,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#E8E5DA",
  },

  actionIcon: {
    color: "#294C3B",
    fontSize: 29,
    marginBottom: 12,
  },

  actionTitle: {
    color: "#294C3B",
    fontSize: 16,
    fontWeight: "bold",
  },

  actionSubtitle: {
    color: "#85877F",
    fontSize: 12,
    marginTop: 5,
  },

  listingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  listingSubtitle: {
    color: "#85877F",
    fontSize: 13,
    marginTop: 5,
  },

  listingCount: {
    color: "#617365",
    fontSize: 12,
    fontWeight: "bold",
  },

  loader: {
    marginVertical: 25,
  },

  emptyCard: {
    backgroundColor: "#FFFFFF",
    padding: 30,
    borderRadius: 17,
    alignItems: "center",
  },

  emptyIcon: {
    color: "#294C3B",
    fontSize: 35,
  },

  emptyTitle: {
    color: "#294C3B",
    fontWeight: "bold",
    fontSize: 18,
    marginTop: 10,
  },

  emptyText: {
    color: "#85877F",
    marginTop: 6,
  },

  pgCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 19,
    marginBottom: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E8E5DA",
    elevation: 3,
    shadowColor: "#000000",
    shadowOpacity: 0.07,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },

  pgImagePlaceholder: {
    height: 135,
    backgroundColor: "#DDE6DA",
    justifyContent: "center",
    alignItems: "center",
  },

  pgImageIcon: {
    fontSize: 42,
    color: "#294C3B",
  },

  pgImageLabel: {
    color: "#526A57",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 2,
    marginTop: 5,
  },

  pgInfo: {
    padding: 17,
  },

  pgName: {
    color: "#263D30",
    fontSize: 19,
    fontWeight: "bold",
  },

  cityText: {
    color: "#637365",
    fontSize: 14,
    marginTop: 9,
  },

  address: {
    color: "#85877F",
    fontSize: 13,
    marginTop: 6,
  },

  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#EEECE4",
  },

  priceLabel: {
    color: "#85877F",
    fontSize: 11,
  },

  price: {
    color: "#294C3B",
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 3,
  },

  detailsButton: {
    backgroundColor: "#294C3B",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 11,
  },

  detailsButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
  },

  logout: {
    marginTop: 18,
    backgroundColor: "#EEEAE0",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  logoutText: {
    color: "#8B5149",
    fontSize: 14,
    fontWeight: "bold",
  },

  footer: {
    textAlign: "center",
    color: "#92948B",
    fontSize: 12,
    marginTop: 20,
  },

  roommateCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  unreadBadge: {
    backgroundColor: "#C75B50",
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },

  unreadBadgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "bold",
  },
});
