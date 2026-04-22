import express from "express";
import { acceptRide, completeRide, createRide } from "../controller/ride.controller.js";

const rideRoutes = express.Router();

rideRoutes.post("/create", createRide);
rideRoutes.post("/accept", acceptRide);
rideRoutes.post("/complete", completeRide);

export default rideRoutes; 