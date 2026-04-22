import Driver from "../models/driver.model.js";

// add driver
export const addDriver = async (req, res) => {
  try {
    const { name, longitude, latitude } = req.body;

    if (!name || !longitude || !latitude) {
      return res.status(400).json({
        message: "name, longitude, latitude required"
      });
    }

    const driver = await Driver.create({
      name,
      location: {
        type: "Point",
        coordinates: [longitude, latitude]
      }
    });

    res.status(201).json({ message: "driver created", driver });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// nearby drivers
export const getNearbyDrivers = async (req, res) => {
  try {
    const { longitude, latitude } = req.query;

    const drivers = await Driver.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
        //   $maxDistance: 5000
        }
      },
      isAvailable: true
    });

    res.json(drivers);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};