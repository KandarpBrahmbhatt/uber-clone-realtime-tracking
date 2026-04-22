// import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
// import { useEffect, useState } from "react";
// import { socket } from "../socket";
// import L from "leaflet";

// // 🚗 Custom Car Icon
// const carIcon = new L.Icon({
//   iconUrl: "https://cdn-icons-png.flaticon.com/512/744/744465.png",
//   iconSize: [30, 30]
// });

// const Map = () => {
//   const [drivers, setDrivers] = useState({});

//   const userLocation = {
//     lat: 23.0225,
//     lng: 72.5714
//   };

//   // 📡 Fetch nearby drivers initially
//   const fetchNearbyDrivers = async () => {
//     try {
//       const res = await fetch(
//         `http://localhost:5000/api/drivers/nearby?longitude=${userLocation.lng}&latitude=${userLocation.lat}`
//       );

//       const data = await res.json();

//       const formatted = {};

//       data.forEach((driver) => {
//         formatted[driver._id] = {
//           lat: driver.location.coordinates[1],
//           lng: driver.location.coordinates[0]
//         };
//       });

//       setDrivers(formatted);
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   useEffect(() => {
//     fetchNearbyDrivers();

//     // 🔄 Listen live driver movement
//     socket.on("driver-moved", (data) => {
//       setDrivers((prev) => ({
//         ...prev,
//         [data.driverId]: {
//           lat: data.latitude,
//           lng: data.longitude
//         }
//       }));
//     });

//     return () => {
//       socket.off("driver-moved");
//     };
//   }, []);

//   return (
//     <MapContainer
//       center={[userLocation.lat, userLocation.lng]}
//       zoom={13}
//       style={{ height: "100vh", width: "100%" }}
//     >
//       <TileLayer
//         attribution="&copy; OpenStreetMap"
//         url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//       />

//       {/* 🚗 Driver Markers */}
//       {Object.keys(drivers).map((id) => (
//         <Marker
//           key={id}
//           position={[drivers[id].lat, drivers[id].lng]}
//           icon={carIcon}
//         >
//           <Popup>Driver: {id}</Popup>
//         </Marker>
//       ))}
//     </MapContainer>
//   );
// };

// export default Map;

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline
} from "react-leaflet";
import { useEffect, useState } from "react";
import { socket } from "../socket";
import L from "leaflet";

// 🚗 Car Icon
const carIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/744/744465.png",
  iconSize: [30, 30]
});

const Map = () => {
  const [drivers, setDrivers] = useState({});
  const [route, setRoute] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [ride, setRide] = useState(null);
  const [eta, setEta] = useState(null);
  const [distance, setDistance] = useState(null);
  const [rideStatus, setRideStatus] = useState("idle");

  const userLocation = {
    lat: 23.0225,
    lng: 72.5714
  };

  // 📡 Fetch drivers
  const fetchNearbyDrivers = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/drivers/nearby?longitude=${userLocation.lng}&latitude=${userLocation.lat}`
      );
      const data = await res.json();

      const formatted = {};
      data.forEach((d) => {
        formatted[d._id] = {
          lat: d.location.coordinates[1],
          lng: d.location.coordinates[0]
        };
      });

      setDrivers(formatted);
    } catch (err) {
      console.log(err);
    }
  };

  // 🛣️ Get route
  const getRoute = async (driver) => {
    try {
      const res = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${userLocation.lng},${userLocation.lat};${driver.lng},${driver.lat}?overview=full&geometries=geojson`
      );

      const data = await res.json();

      const coords = data.routes[0].geometry.coordinates.map(
        ([lng, lat]) => [lat, lng]
      );

      setRoute(coords);
      setEta((data.routes[0].duration / 60).toFixed(2));
      setDistance((data.routes[0].distance / 1000).toFixed(2));
    } catch (err) {
      console.log(err);
    }
  };

  // 🚗 Book Ride
  const bookRide = async () => {
    if (!selectedDriver) {
      return alert("Select driver first");
    }

    try {
      const res = await fetch("http://localhost:5000/api/rides/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          userId: "69e70db936f77cca40a6d476",
          longitude: userLocation.lng,
          latitude: userLocation.lat
        })
      });

      const data = await res.json();

      // 🔥 FIX: support both API formats
      const rideData = data.ride || data;

      setRide(rideData);
      setRideStatus("pending");

      // 🔥 Start tracking immediately
      const driver = drivers[rideData.driver];
      if (driver) {
        setSelectedDriver({ id: rideData.driver, ...driver });
        getRoute(driver);
      }
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchNearbyDrivers();

    // 🚗 Driver movement
    socket.on("driver-moved", (data) => {
      setDrivers((prev) => {
        const updated = {
          ...prev,
          [data.driverId]: {
            lat: data.latitude,
            lng: data.longitude
          }
        };

        // Track only assigned driver
        if (
          ride &&
          data.driverId === String(ride.driver) // FIXED
        ) {
          getRoute({
            lat: data.latitude,
            lng: data.longitude
          });
        }

        return updated;
      });
    });

    // ✅ Ride accepted
    socket.on("ride-accepted", ({ rideId }) => {
      console.log("ACCEPT EVENT:", rideId, ride?._id);

      if (ride && String(ride._id) === String(rideId)) {
        setRideStatus("accepted");
      }
    });

    // 🏁 Ride completed
    socket.on("ride-completed", ({ rideId }) => {
      if (ride && String(ride._id) === String(rideId)) {
        setRideStatus("completed");
        alert("Ride completed 🎉");
      }
    });

    return () => {
      socket.off("driver-moved");
      socket.off("ride-accepted");
      socket.off("ride-completed");
    };
  }, [ride]);

  return (
    <>
      {/* 🔘 Book Ride */}
      <button
        onClick={bookRide}
        style={{
          position: "absolute",
          top: 10,
          left: 10,
          zIndex: 1000,
          padding: "10px",
          background: "black",
          color: "white",
          border: "none",
          borderRadius: "5px"
        }}
      >
        Book Ride
      </button>

      {/* 📊 Ride Info */}
      {ride && (
        <div
          style={{
            position: "absolute",
            top: 60,
            left: 10,
            background: "white",
            padding: "10px",
            zIndex: 1000,
            borderRadius: "5px"
          }}
        >
          🚗 Status: {rideStatus || "pending"} <br />
          ⏱ ETA: {eta || "calculating..."} min <br />
          📏 Distance: {distance || "calculating..."} km
        </div>
      )}

      <MapContainer
        center={[userLocation.lat, userLocation.lng]}
        zoom={13}
        style={{ height: "100vh", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* 👤 User */}
        <Marker position={[userLocation.lat, userLocation.lng]}>
          <Popup>You</Popup>
        </Marker>

        {/* 🚗 Drivers */}
        {Object.keys(drivers).map((id) => (
          <Marker
            key={id}
            position={[drivers[id].lat, drivers[id].lng]}
            icon={carIcon}
            eventHandlers={{
              click: () => {
                setSelectedDriver({ id, ...drivers[id] });
                getRoute(drivers[id]);
              }
            }}
          >
            <Popup>Driver: {id}</Popup>
          </Marker>
        ))}

        {/* 🛣️ Route */}
        {route.length > 0 && <Polyline positions={route} />}
      </MapContainer>
    </>
  );
};

export default Map;