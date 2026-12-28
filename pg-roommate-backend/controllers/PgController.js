const Pg = require("../models/Pg");


// Add PG
const addPg = async (req, res) => {
  try {
    const {
      title,
      rent,
      city,
      address,
      gender,
      description,
      images,
      roomType,
      availableBeds,
      securityDeposit,
      foodAvailable,
      foodType,
      amenities,
      isAvailable,
    } = req.body;

    const pg = await Pg.create({
      title,
      rent,
      city,
      address,
      gender,
      description,
      images,
      roomType,
      availableBeds,
      securityDeposit,
      foodAvailable,
      foodType,
      amenities,
      isAvailable,

      // Automatically identify the logged-in user
      postedBy: req.user.id,
    });

    res.status(201).json({
      message: "PG added successfully",
      pg,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// Get All PGs
const getAllPgs = async (req, res) => {
  try {
    const pgs = await Pg.find();
    res.status(200).json(pgs);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// Search PG by City (Case-Insensitive)
const searchPgByCity = async (req, res) => {
  try {
    const city = req.query.city;

    if (!city || !city.trim()) {
      return res.status(400).json({
        message: "Please enter a city name",
      });
    }

    const escapedCity = city.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const pgs = await Pg.find({
      city: { $regex: `^${escapedCity}$`, $options: "i" },
    });

    res.status(200).json(pgs);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


// Filter PG by Rent
const filterByRent = async (req, res) => {

  try {

    const maxRent = Number(req.query.maxRent);

    const pgs = await Pg.find({
      rent: {
        $lte: maxRent
      }
    });

    res.status(200).json(pgs);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

module.exports = {
  addPg,
  getAllPgs,
  searchPgByCity,
  filterByRent
};