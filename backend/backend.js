// import express from "express";
// import http from "http";
// import { Server } from "socket.io";
// import cors from "cors";

// import connectDB  from "./config/db.js";
// import driverRoutes from "./routes/driver.routes.js";
// import { driverSocket, rideSocket } from "./sockets/driver.sockets.js";
// import dotenv from 'dotenv'
// import rideRoutes from "./routes/ride.routes.js";
// dotenv.config()

// const app = express();
// const server = http.createServer(app);
// const io = new Server(server);

// app.use(cors());
// app.use(express.json());

// // Routes
// app.use("/api/drivers", driverRoutes);

// // Socket
// driverSocket(io);

// // add route
// app.use("/api/rides", rideRoutes);

// // add socket
// rideSocket(io);
// const PORT = 5000;
// server.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
//   connectDB();
// });

import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import driverRoutes from "./routes/driver.routes.js";
import rideRoutes from "./routes/ride.routes.js";
import setupSocket from "./sockets/driver.sockets.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// Socket
export const io = new Server(server, {
  cors: { origin: "*" }
});

setupSocket(io);

// middleware
app.use(cors());
app.use(express.json());

// routes
app.use("/api/drivers", driverRoutes);
app.use("/api/rides", rideRoutes);

// start server
const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  connectDB();
});