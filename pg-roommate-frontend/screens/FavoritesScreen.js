
import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

export default function FavoritesScreen({ navigation }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = async () => {
    try {
      const token = await AsyncStorage.getItem("token");

      if (!token) {
        Alert.alert("Login Required", "Please login again.");
        navigation.replace("Login");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/favorite/all",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setFavorites(data);
      } else {
        Alert.alert(
          "Error",
          data.message || "Unable to fetch favorites"
        );
      }
    } catch (error) {
      console.log("FAVORITES ERROR:", error);
      Alert.alert("Error", "Could not connect to backend");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const removeFavorite = async (pgId) => {
    try {
      const token = await AsyncStorage.getItem("token");

      const response = await fetch(
        `http://localhost:5000/api/favorite/remove/${pgId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Removed", "PG removed from favorites.");
        fetchFavorites();
      } else {
        Alert.alert(
          "Error",
          data.message || "Could not remove favorite"
        );
      }
    } catch (error) {
      console.log("REMOVE FAVORITE ERROR:", error);
      Alert.alert("Error", "Could not connect to backend");
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.eyebrow}>YOUR COLLECTION</Text>
        <Text style={styles.heading}>Saved Places ♡</Text>
        <Text style={styles.subtitle}>
          Keep all your favourite stays in one place.
        </Text>
      </View>

      {/* Loading */}
      {loading && (
        <ActivityIndicator
          size="large"
          color="#294C3B"
          style={styles.loader}
        />
      )}

      {/* Empty State */}
      {!loading && favorites.length === 0 && (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconBox}>
            <Text style={styles.emptyEmoji}>♡</Text>
          </View>

          <Text style={styles.emptyText}>
            Nothing saved yet
          </Text>

          <Text style={styles.emptySubText}>
            Explore available PGs and save the places
            you would love to stay in.
          </Text>

          <TouchableOpacity
            style={styles.browseButton}
            onPress={() => navigation.navigate("Home")}
          >
            <Text style={styles.browseText}>
              Explore PGs →
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Favorites List */}
      {!loading &&
        favorites.map((favorite) => {
          const pg = favorite.pg;

          if (!pg) return null;

          return (
            <View key={favorite._id} style={styles.card}>
              <View style={styles.imagePlaceholder}>
                <Text style={styles.homeIcon}>⌂</Text>
                <Text style={styles.imageLabel}>SAVED STAY</Text>
              </View>

              <View style={styles.cardContent}>
                <Text style={styles.pgName}>{pg.title}</Text>

                <Text style={styles.city}>
                  📍 {pg.city}
                </Text>

                <Text style={styles.address}>
                  {pg.address}
                </Text>

                <View style={styles.separator} />

                <View style={styles.cardBottom}>
                  <View>
                    <Text style={styles.priceLabel}>
                      Monthly rent
                    </Text>
                    <Text style={styles.rent}>
                      ₹{pg.rent}
                    </Text>
                  </View>

                  <Text style={styles.heart}>♥</Text>
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={styles.detailsButton}
                    onPress={() =>
                      navigation.navigate("PGDetails", { pg: pg })
                    }
                  >
                    <Text style={styles.detailsText}>
                      View Details →
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => removeFavorite(pg._id)}
                  >
                    <Text style={styles.removeText}>
                      Remove
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        })}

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
    padding: 23,
    borderRadius: 20,
    marginBottom: 25,
  },

  eyebrow: {
    color: "#D8C8A6",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 3,
    marginBottom: 10,
  },

  heading: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
  },

  subtitle: {
    color: "#D7E0D8",
    fontSize: 13,
    marginTop: 8,
    lineHeight: 20,
  },

  loader: {
    marginTop: 35,
  },

  emptyContainer: {
    backgroundColor: "#FFFFFF",
    padding: 28,
    borderRadius: 20,
    alignItems: "center",
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#E8E5DA",
  },

  emptyIconBox: {
    width: 75,
    height: 75,
    borderRadius: 38,
    backgroundColor: "#E8EEE6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  emptyEmoji: {
    color: "#294C3B",
    fontSize: 43,
  },

  emptyText: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#294C3B",
  },

  emptySubText: {
    fontSize: 14,
    color: "#85877F",
    textAlign: "center",
    marginTop: 10,
    lineHeight: 22,
  },

  browseButton: {
    backgroundColor: "#294C3B",
    paddingVertical: 14,
    paddingHorizontal: 25,
    borderRadius: 12,
    marginTop: 22,
  },

  browseText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },

  card: {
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

  imagePlaceholder: {
    height: 125,
    backgroundColor: "#DDE6DA",
    justifyContent: "center",
    alignItems: "center",
  },

  homeIcon: {
    color: "#294C3B",
    fontSize: 43,
  },

  imageLabel: {
    color: "#526A57",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 2,
    marginTop: 4,
  },

  cardContent: {
    padding: 18,
  },

  pgName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#294C3B",
  },

  city: {
    fontSize: 14,
    color: "#637365",
    marginTop: 9,
  },

  address: {
    fontSize: 13,
    color: "#85877F",
    marginTop: 6,
  },

  separator: {
    height: 1,
    backgroundColor: "#EEECE4",
    marginVertical: 15,
  },

  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },

  priceLabel: {
    color: "#85877F",
    fontSize: 11,
  },

  rent: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#294C3B",
    marginTop: 3,
  },

  heart: {
    fontSize: 27,
    color: "#B36A5C",
  },

  buttonRow: {
    flexDirection: "row",
    gap: 10,
  },

  detailsButton: {
    flex: 1,
    backgroundColor: "#294C3B",
    padding: 13,
    borderRadius: 11,
    alignItems: "center",
  },

  detailsText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 13,
  },

  removeButton: {
    backgroundColor: "#F3E8E4",
    padding: 13,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  removeText: {
    color: "#9C5148",
    fontWeight: "bold",
    fontSize: 13,
  },

  footer: {
    textAlign: "center",
    color: "#92948B",
    fontSize: 12,
    marginTop: 15,
  },
});
