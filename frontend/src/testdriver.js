import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

export const startTestDriver = (driverId) => {
  socket.emit("driver-online", { driverId });

  setInterval(() => {
    socket.emit("driver-location", {
      driverId,
      longitude: 72.5714 + Math.random() * 0.01,
      latitude: 23.0225 + Math.random() * 0.01
    });
  }, 3000);
};