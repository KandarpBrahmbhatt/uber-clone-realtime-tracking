// import Ride from "../models/ride.model.js";
// import Driver from "../models/driver.model.js";

// //  Create Ride + Auto Match Driver
// export const createRide = async (req, res) => {
//   try {
//     const { userId, longitude, latitude } = req.body;

//     //  Find nearest driver
//     const nearestDriver = await Driver.findOne({
//       location: {
//         $near: {
//           $geometry: {
//             type: "Point",
//             coordinates: [longitude, latitude]
//           },
//           $maxDistance: 5000
//         }
//       },
//       isAvailable: true
//     });

//     if (!nearestDriver) {
//       return res.json({ message: "No drivers available" });
//     }

//     // 2. Create ride
//     const ride = await Ride.create({
//       user: userId,
//       driver: nearestDriver._id,
//       pickupLocation: {
//         type: "Point",
//         coordinates: [longitude, latitude]
//       },
//       status: "accepted"
//     });

//     // 3. Mark driver busy
//     nearestDriver.isAvailable = false;
//     await nearestDriver.save();

//     // res.json({
//     //   message: "Ride booked",
//     //   ride,
//     //   driver: nearestDriver
//     // });
//     res.status(200).json({message:"Ride booked",ride,driver:nearestDriver})
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// };


// adding socketio for live traking 

import Ride from "../models/ride.model.js";
import Driver from "../models/driver.model.js";
import { drivers } from "../utils/driverStore.js";
import { io } from "../backend.js";

// create ride
export const createRide = async (req, res) => {
  try {
    const { userId, longitude, latitude } = req.body;

    if (!userId || !longitude || !latitude) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const nearestDriver = await Driver.findOne({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [longitude, latitude]
          },
        //   $maxDistance: 5000
        }
      },
      isAvailable: true
    });

    if (!nearestDriver) {
      return res.json({ message: "No drivers available" });
    }

    const ride = await Ride.create({
      user: userId,
      driver: nearestDriver._id,
      pickupLocation: {
        type: "Point",
        coordinates: [longitude, latitude]
      },
      status: "pending"
    });

    // mark driver busy
    nearestDriver.isAvailable = false;
    await nearestDriver.save();

    // notify driver
    const socketId = drivers[nearestDriver._id.toString()];

    if (socketId) {
      io.to(socketId).emit("new-ride", {
        rideId: ride._id
      });
    }

    res.json({ message: "Ride created", ride });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// accept ride
export const acceptRide = async (req, res) => {
  const { rideId } = req.body;

  const ride = await Ride.findById(rideId);
  ride.status = "accepted";
  await ride.save();

  io.emit("ride-accepted", { rideId });

  res.json({ message: "accepted" });
};

// complete ride
export const completeRide = async (req, res) => {
  const { rideId } = req.body;

  const ride = await Ride.findById(rideId);
  ride.status = "completed";
  await ride.save();

  await Driver.findByIdAndUpdate(ride.driver, {
    isAvailable: true
  });

  io.emit("ride-completed", { rideId });

  res.json({ message: "completed" });
};