import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { Image } from "react-native";

const API_URL = "http://localhost:5000/api";

export default function AddPGScreen({ navigation }) {
  const [title, setTitle] = useState("");
  const [rent, setRent] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [gender, setGender] = useState("Any");
  const [description, setDescription] = useState("");

  const [roomType, setRoomType] = useState("Single");
  const [availableBeds, setAvailableBeds] = useState("1");
  const [securityDeposit, setSecurityDeposit] = useState("0");

  const [foodAvailable, setFoodAvailable] = useState(false);
  const [foodType, setFoodType] = useState("Not Available");
  const [amenities, setAmenities] = useState("");

  const [loading, setLoading] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);

  const pickImages = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: 5,
        quality: 0.7,
      });

      if (!result.canceled) {
        setSelectedImages(result.assets);
      }
    } catch (error) {
      showMessage("Unable to select images.");
    }
  };

  const showMessage = (message) => {
    if (typeof window !== "undefined" && window.alert) {
      window.alert(message);
    } else {
      Alert.alert("StayWithMe", message);
    }
  };

  const handleAddPG = async () => {
    if (!title.trim() || !rent || !city.trim() || !address.trim()) {
      showMessage("Please fill in all required fields.");
      return;
    }

    if (
      Number(rent) <= 0 ||
      Number(availableBeds) < 0 ||
      Number(securityDeposit) < 0
    ) {
      showMessage("Please enter valid rent, beds and deposit values.");
      return;
    }

    try {
      setLoading(true);

      const token = await AsyncStorage.getItem("token");

      if (!token) {
        showMessage("Please log in again to add a PG.");
        return;
      }

      const pgData = {
        title: title.trim(),
        rent: Number(rent),
        city: city.trim(),
        address: address.trim(),
        gender,
        description: description.trim(),
        roomType,
        availableBeds: Number(availableBeds),
        securityDeposit: Number(securityDeposit),
        foodAvailable,
        foodType: foodAvailable ? foodType : "Not Available",
        amenities: amenities
          .split(",")
          .map((item) => item.trim())
          .filter((item) => item !== ""),
      };

      const response = await fetch(`${API_URL}/pg/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(pgData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add PG.");
      }

      showMessage("PG added successfully!");

      navigation.goBack();
    } catch (error) {
      showMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const renderOptions = (options, selected, onSelect) => (
    <View style={styles.optionsContainer}>
      {options.map((option) => (
        <TouchableOpacity
          key={option}
          style={[
            styles.option,
            selected === option && styles.selectedOption,
          ]}
          onPress={() => onSelect(option)}
        >
          <Text
            style={[
              styles.optionText,
              selected === option && styles.selectedOptionText,
            ]}
          >
            {option}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>Add a PG Listing</Text>
      <Text style={styles.subtitle}>
        Share your accommodation details with people looking for a PG.
      </Text>

      <Text style={styles.label}>PG Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter PG name"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Monthly Rent (₹) *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter monthly rent"
        value={rent}
        onChangeText={setRent}
        keyboardType="numeric"
      />

      <Text style={styles.label}>City *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter city"
        value={city}
        onChangeText={setCity}
      />

      <Text style={styles.label}>Full Address *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter complete address"
        value={address}
        onChangeText={setAddress}
        multiline
      />

      <Text style={styles.label}>Suitable For</Text>
      {renderOptions(["Male", "Female", "Any"], gender, setGender)}

      <Text style={styles.label}>Room Type</Text>
      {renderOptions(
        ["Single", "Double Sharing", "Triple Sharing", "Four Sharing"],
        roomType,
        setRoomType
      )}

      <Text style={styles.label}>Available Beds</Text>
      <TextInput
        style={styles.input}
        placeholder="Number of available beds"
        value={availableBeds}
        onChangeText={setAvailableBeds}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Security Deposit (₹)</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter security deposit"
        value={securityDeposit}
        onChangeText={setSecurityDeposit}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Food Available?</Text>
      {renderOptions(["Yes", "No"], foodAvailable ? "Yes" : "No", (value) => {
        setFoodAvailable(value === "Yes");
      })}

      {foodAvailable && (
        <>
          <Text style={styles.label}>Food Type</Text>
          {renderOptions(
            ["Vegetarian", "Non-Vegetarian", "Both"],
            foodType,
            setFoodType
          )}
        </>
      )}

      <Text style={styles.label}>PG Photos (Up to 5)</Text>

      <TouchableOpacity
        style={styles.photoButton}
        onPress={pickImages}
      >
        <Text style={styles.photoButtonText}>
          + Select PG Photos
        </Text>
      </TouchableOpacity>

      <View style={styles.imagePreviewContainer}>
        {selectedImages.map((image, index) => (
          <Image
            key={index}
            source={{ uri: image.uri }}
            style={styles.imagePreview}
          />
        ))}
      </View>

      <Text style={styles.label}>Amenities</Text>
      <TextInput
        style={styles.input}
        placeholder="Wi-Fi, Laundry, Parking, AC"
        value={amenities}
        onChangeText={setAmenities}
      />
      <Text style={styles.hint}>Separate amenities with commas.</Text>

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.descriptionInput]}
        placeholder="Describe your PG and its facilities"
        value={description}
        onChangeText={setDescription}
        multiline
        textAlignVertical="top"
      />

      <TouchableOpacity
        style={[styles.submitButton, loading && styles.disabledButton]}
        onPress={handleAddPG}
        disabled={loading}
      >
        <Text style={styles.submitButtonText}>
          {loading ? "Adding PG..." : "Add PG"}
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
    paddingBottom: 40,
    maxWidth: 650,
    width: "100%",
    alignSelf: "center",
  },
  heading: {
    fontSize: 25,
    fontWeight: "700",
    color: "#294C3B",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#68766D",
    marginBottom: 22,
    lineHeight: 21,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#294C3B",
    marginBottom: 8,
    marginTop: 14,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D9DED7",
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
    color: "#26372D",
  },
  descriptionInput: {
    minHeight: 110,
  },
  optionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  option: {
    borderWidth: 1,
    borderColor: "#C9D2C9",
    borderRadius: 20,
    paddingVertical: 9,
    paddingHorizontal: 15,
    backgroundColor: "#FFFFFF",
  },
  selectedOption: {
    backgroundColor: "#294C3B",
    borderColor: "#294C3B",
  },
  optionText: {
    color: "#294C3B",
    fontSize: 13,
  },
  selectedOptionText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  hint: {
    fontSize: 12,
    color: "#78847B",
    marginTop: 5,
  },
  submitButton: {
    backgroundColor: "#294C3B",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 28,
  },
  disabledButton: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  photoButton: {
    backgroundColor: "#E5EDE5",
    borderWidth: 1,
    borderColor: "#294C3B",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
  },

  photoButtonText: {
    color: "#294C3B",
    fontWeight: "700",
  },

  imagePreviewContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 12,
  },

  imagePreview: {
    width: 90,
    height: 90,
    borderRadius: 10,
  },
});
