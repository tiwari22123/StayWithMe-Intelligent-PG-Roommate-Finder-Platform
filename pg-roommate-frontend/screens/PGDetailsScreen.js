
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

export default function PGDetailsScreen({ route, navigation }) {
  const { pg } = route.params;

  const addToFavorites = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        Alert.alert(
          "Login Required",
          "Please login again to add favorites."
        );
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/favorite/add",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            pgId: pg._id,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        Alert.alert(
          "Success ❤️",
          "PG added to your favorites!"
        );
      } else {
        Alert.alert(
          "Favorite",
          data.message || "Could not add favorite"
        );
      }
    } catch (error) {
      console.log("FAVORITE ERROR:", error);

      Alert.alert(
        "Error",
        "Could not connect to backend"
      );
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Top section */}
      <TouchableOpacity
        style={styles.backLink}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backLinkText}>← Back to PGs</Text>
      </TouchableOpacity>

      {/* PG Header */}
      <View style={styles.headerCard}>
        <View style={styles.imagePlaceholder}>
          <Text style={styles.homeIcon}>⌂</Text>
          <Text style={styles.imageLabel}>YOUR NEXT HOME</Text>
        </View>

        <View style={styles.headerInfo}>
          <Text style={styles.eyebrow}>PROPERTY DETAILS</Text>

          <Text style={styles.title}>{pg.title}</Text>

          <Text style={styles.location}>📍 {pg.city}</Text>
        </View>
      </View>

      {/* Rent */}
      <View style={styles.rentCard}>
        <View>
          <Text style={styles.rentLabel}>Monthly Rent</Text>
          <Text style={styles.rent}>₹{pg.rent}</Text>
          <Text style={styles.perMonth}>per month</Text>
        </View>

        <View style={styles.rentIconBox}>
          <Text style={styles.rentIcon}>₹</Text>
        </View>
      </View>

      {/* Property Information */}
      <Text style={styles.sectionTitle}>Property Information</Text>

      <View style={styles.infoCard}>
        <View style={styles.infoItem}>
          <View style={styles.infoIconBox}>
            <Text style={styles.infoIcon}>⌖</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Full Address</Text>
            <Text style={styles.value}>{pg.address}</Text>
          </View>
        </View>

        <View style={styles.separator} />

        <View style={styles.infoItem}>
          <View style={styles.infoIconBox}>
            <Text style={styles.infoIcon}>♧</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.label}>Suitable For</Text>
            <Text style={styles.value}>{pg.gender || "Any"}</Text>
          </View>
        </View>
      </View>

      {/* Description */}
      <Text style={styles.sectionTitle}>About This PG</Text>

      <View style={styles.descriptionCard}>
        <Text style={styles.description}>
          {pg.description ||
            "No description available for this PG."}
        </Text>
      </View>

      {/* Favorite Button */}
      <TouchableOpacity
        style={styles.favoriteButton}
        onPress={addToFavorites}
      >
        <Text style={styles.favoriteText}>
          ♡  Add to Favorites
        </Text>
      </TouchableOpacity>

      {/* Contact Owner */}
      <TouchableOpacity
        style={styles.contactButton}
        onPress={() => {
          console.log("Contact Owner clicked", pg);
        }}
      >
        <Text style={styles.contactText}>
          Contact Owner  →
        </Text>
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

  backLink: {
    marginBottom: 18,
    alignSelf: "flex-start",
  },

  backLinkText: {
    color: "#294C3B",
    fontSize: 15,
    fontWeight: "bold",
  },

  headerCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#E8E5DA",
    elevation: 3,
  },

  imagePlaceholder: {
    height: 165,
    backgroundColor: "#DDE6DA",
    justifyContent: "center",
    alignItems: "center",
  },

  homeIcon: {
    fontSize: 55,
    color: "#294C3B",
  },

  imageLabel: {
    color: "#526A57",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 3,
    marginTop: 5,
  },

  headerInfo: {
    padding: 20,
  },

  eyebrow: {
    color: "#9A8D70",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 2,
    marginBottom: 9,
  },

  title: {
    color: "#253D30",
    fontSize: 25,
    fontWeight: "bold",
  },

  location: {
    color: "#68786A",
    fontSize: 15,
    marginTop: 9,
  },

  rentCard: {
    backgroundColor: "#294C3B",
    borderRadius: 18,
    padding: 21,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 27,
  },

  rentLabel: {
    color: "#D7E0D8",
    fontSize: 13,
  },

  rent: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "bold",
    marginTop: 5,
  },

  perMonth: {
    color: "#D7E0D8",
    fontSize: 12,
    marginTop: 3,
  },

  rentIconBox: {
    width: 53,
    height: 53,
    borderRadius: 15,
    backgroundColor: "#496956",
    justifyContent: "center",
    alignItems: "center",
  },

  rentIcon: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
  },

  sectionTitle: {
    color: "#253D30",
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 13,
  },

  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 18,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: "#E8E5DA",
  },

  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },

  infoIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#E8EEE6",
    justifyContent: "center",
    alignItems: "center",
  },

  infoIcon: {
    color: "#294C3B",
    fontSize: 24,
  },

  infoContent: {
    flex: 1,
  },

  label: {
    color: "#85877F",
    fontSize: 12,
    marginBottom: 5,
  },

  value: {
    color: "#293D30",
    fontSize: 15,
    fontWeight: "600",
  },

  separator: {
    height: 1,
    backgroundColor: "#EEECE4",
    marginVertical: 17,
  },

  descriptionCard: {
    backgroundColor: "#FFFFFF",
    padding: 19,
    borderRadius: 17,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: "#E8E5DA",
  },

  description: {
    color: "#626B61",
    fontSize: 15,
    lineHeight: 25,
  },

  favoriteButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#294C3B",
    padding: 16,
    borderRadius: 13,
    alignItems: "center",
    marginBottom: 13,
  },

  favoriteText: {
    color: "#294C3B",
    fontSize: 16,
    fontWeight: "bold",
  },

  contactButton: {
    backgroundColor: "#294C3B",
    padding: 17,
    borderRadius: 13,
    alignItems: "center",
  },

  contactText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  footer: {
    textAlign: "center",
    color: "#92948B",
    fontSize: 12,
    marginTop: 24,
  },
});
