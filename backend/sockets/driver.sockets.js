// import Driver from "../models/driver.model.js";

// export const driverSocket = (io) => {
//   io.on("connection", (socket) => {
//     console.log("Driver Connected:", socket.id);

//     socket.on("updateLocation", async (data) => {
//       const { driverId, longitude, latitude } = data;

//       await Driver.findByIdAndUpdate(driverId, {
//         location: {
//           type: "Point",
//           coordinates: [longitude, latitude]
//         }
//       });
//     });

//     socket.on("disconnect", () => {
//       console.log("Driver Disconnected");
//     });
//   });
// };

// export const rideSocket = (io) => {
//   io.on("connection", (socket) => {
//     console.log("User Connected");

//     socket.on("requestRide", (data) => {
//       // emit to drivers (you can improve later)
//       io.emit("newRide", data);
//     });
//   });
// };
import Driver from "../models/driver.model.js";
import { drivers } from "../utils/driverStore.js";

const setupSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("Connected:", socket.id);

    // driver online
    socket.on("driver-online", ({ driverId }) => {
      drivers[driverId] = socket.id;
      console.log("Driver online:", driverId);
    });

    // driver location update
    socket.on("driver-location", async ({ driverId, longitude, latitude }) => {
      await Driver.findByIdAndUpdate(driverId, {
        location: {
          type: "Point",
          coordinates: [longitude, latitude]
        }
      });

      // broadcast to all users
      io.emit("driver-moved", {
        driverId,
        longitude,
        latitude
      });
    });

    socket.on("disconnect", () => {
      console.log("Disconnected:", socket.id);
    });
  });
};

export default setupSocket;