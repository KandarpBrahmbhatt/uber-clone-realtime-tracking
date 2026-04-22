import driverModel from "../models/driver.model.js"

export const adddriver = async (req, resp) => {
    try {
        const { name, longitude, latitude } = req.body
        console.log(req.body)

        if (!name || !longitude || !latitude) {
            return resp.status(400).json({ message: "All filed are required" })
        }

        const driver = await driverModel.create({
            name,
            location: {
                type: "Point",
                coordinates: [longitude, latitude]
            }
        })

        return resp.status(200).json({ message: "diver is created successfully", driver })
    } catch (error) {
        console.log(error)
        return resp.status(400).json({ message: "diver is created error", error })
    }
}

export const getdriver = async (req, resp) => {
    try {
        const { longitude, latitude } = req.body
        console.log(req.body)

        if (!longitude || !latitude) {
            return resp.status(400).json({ message: "All field are required" })
        }

        // aa niche main geospatial index nu lakhelu 6e and model ma.

        const driver = await driverModel.find({
            // filtering based on the location field 
            location: {
                // $near: MongoDB geospatial operator
                // Finds nearest locations first
                $near: {
                    // This field must be in GeoJSON format
                    $geometry: {
                        type: "point",
                        coordinates: [parseFloat(longitude), parseFloat(latitude)] // convert string to number
                    },
                    $maxDistance: 5000 // 5km Find drivers within 5 km radius”
                }
            },
            isAvailable: true
        })

        return resp.status(200).json({ message: "driver getting successfully", driver })
    } catch (error) {
        console.log(error)
        return resp.status(400).json({ message: "driver getting error", error: err.message })
    }
}