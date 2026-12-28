const mongoose = require("mongoose");

const pgSchema = new mongoose.Schema(
  {
    // Basic PG Details
    title: {
      type: String,
      required: true,
      trim: true,
    },

    rent: {
      type: Number,
      required: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Any"],
      default: "Any",
    },

    description: {
      type: String,
      trim: true,
    },

    // Person who posted this PG
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // PG Photos (image URLs)
    images: [
      {
        type: String,
      },
    ],

    // Room Details
    roomType: {
      type: String,
      enum: ["Single", "Double Sharing", "Triple Sharing", "Four Sharing"],
      default: "Single",
    },

    availableBeds: {
      type: Number,
      default: 1,
      min: 0,
    },

    // Pricing
    securityDeposit: {
      type: Number,
      default: 0,
    },

    // Food Details
    foodAvailable: {
      type: Boolean,
      default: false,
    },

    foodType: {
      type: String,
      enum: ["Vegetarian", "Non-Vegetarian", "Both", "Not Available"],
      default: "Not Available",
    },

    // Facilities
    amenities: [
      {
        type: String,
      },
    ],

    // Availability
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Pg", pgSchema);
