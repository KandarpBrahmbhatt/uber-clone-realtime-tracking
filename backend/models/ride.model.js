import mongoose from "mongoose";

const rideSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Driver",
      default: null
    },
    pickupLocation: {
      type: {
        type: String,
        enum: ["Point"]
      },
      coordinates: [Number]
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "completed"],
      default: "pending"
    }
  },
  { timestamps: true }
);

rideSchema.index({ pickupLocation: "2dsphere" });

export default mongoose.model("Ride", rideSchema);