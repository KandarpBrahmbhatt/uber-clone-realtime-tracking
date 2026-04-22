import express from "express";
import {
  addDriver,
  getNearbyDrivers
} from "../controller/driver.controller.js"

const router = express.Router();

router.post("/add", addDriver);
router.get("/nearby", getNearbyDrivers);

export default router;