import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

export const startDriverTracking = (driverId) => {
  socket.emit("driver-online", { driverId });

  navigator.geolocation.watchPosition((pos) => {
    socket.emit("driver-location", {
      driverId,
      longitude: pos.coords.longitude,
      latitude: pos.coords.latitude
    });
  });
};