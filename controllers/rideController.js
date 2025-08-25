import Ride from '../models/Ride.js';

export const createRide = async (req, res) => {
  try {
    const { from, to, date, time, seats, price, description } = req.body;
    
    if (req.user.role !== 'driver') {
      return res.status(403).json({ error: "Only drivers can create rides" });
    }

    if (!from || !to || !date || !time || !seats || !price) {
      return res.status(400).json({ error: "All required fields must be filled" });
    }

    const seatsNum = parseInt(seats);
    const priceNum = parseFloat(price);

    if (seatsNum < 1 || seatsNum > 8) {
      return res.status(400).json({ error: "Seats must be between 1 and 8" });
    }

    if (priceNum < 1) {
      return res.status(400).json({ error: "Price must be at least ₹1" });
    }


    const rideDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (rideDate < today) {
      return res.status(400).json({ error: "Please select a future date" });
    }


    const newRide = new Ride({
      driverId: req.user.id,
      driverName: req.user.name,
      from,
      to,
      date,
      time,
      seats: parseInt(seats),
      availableSeats: parseInt(seats),
      price: parseFloat(price),
      description,
      bookings: [],
      status: 'active'
    });

    await newRide.save();
    res.json({ success: true, ride: newRide });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

export const getRides = async (req, res) => {
  try {
    const { from, to, date } = req.query;

    let query = {
      status: 'active',
      availableSeats: { $gt: 0 }
    };
    
    if (from) {
      query.from = { $regex: from, $options: 'i' };
    }
    
    if (to) {
      query.to = { $regex: to, $options: 'i' };
    }
    
    if (date) {
      query.date = date;
    }
    
    const availableRides = await Ride.find(query).sort({ createdAt: -1 });
    res.json(availableRides);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

export const getMyRides = async (req, res) => {
  try {
    if (req.user.role === 'driver') {
      const createdRides = await Ride.find({ driverId: req.user.id }).sort({ createdAt: -1 });
      const bookedRides = await Ride.find({ 
        'bookings.passengerId': req.user.id 
      }).sort({ createdAt: -1 });
      

      const allRides = [...createdRides];
      bookedRides.forEach(ride => {
        if (!allRides.find(r => r._id.toString() === ride._id.toString())) {
          allRides.push(ride);
        }
      });
      
      res.json(allRides);
    } else {
      const bookedRides = await Ride.find({ 
        'bookings.passengerId': req.user.id 
      }).sort({ createdAt: -1 });
      res.json(bookedRides);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

export const bookRide = async (req, res) => {
  try {
    const rideId = req.params.id;
    const { seats } = req.body;
    const seatsToBook = parseInt(seats) || 1;
    
    const ride = await Ride.findById(rideId);
    if (!ride) {
      return res.status(404).json({ error: "Ride not found" });
    }
    
    if (ride.availableSeats < seatsToBook) {
      return res.status(400).json({ error: "Not enough seats available" });
    }
    
    if (ride.driverId.toString() === req.user.id) {
      return res.status(400).json({ error: "You cannot book your own ride" });
    }

    // Check if user already booked this ride
    const existingBooking = ride.bookings.find(b => b.passengerId.toString() === req.user.id);
    if (existingBooking) {
      return res.status(400).json({ error: "You have already booked this ride" });
    }

    // Add booking
    const booking = {
      passengerId: req.user.id,
      passengerName: req.user.name,
      seats: seatsToBook,
      status: 'confirmed'
    };

    ride.bookings.push(booking);
    await ride.save(); // This will trigger the pre-save middleware to update availableSeats
    
    res.json({ success: true, booking });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// Cancel a booking
export const cancelBooking = async (req, res) => {
  try {
    const rideId = req.params.id;
    const ride = await Ride.findById(rideId);
    
    if (!ride) {
      return res.status(404).json({ error: "Ride not found" });
    }

    const bookingIndex = ride.bookings.findIndex(b => b.passengerId.toString() === req.user.id);
    if (bookingIndex === -1) {
      return res.status(404).json({ error: "Booking not found" });
    }

    // Remove the booking
    ride.bookings.splice(bookingIndex, 1);
    await ride.save(); // This will trigger the pre-save middleware to update availableSeats
    
    res.json({ success: true, message: "Booking cancelled" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// Delete a ride (for drivers)
export const deleteRide = async (req, res) => {
  try {
    const rideId = req.params.id;
    const ride = await Ride.findById(rideId);
    
    if (!ride) {
      return res.status(404).json({ error: "Ride not found" });
    }

    if (ride.driverId.toString() !== req.user.id) {
      return res.status(403).json({ error: "You can only delete your own rides" });
    }

    await Ride.findByIdAndDelete(rideId);
    res.json({ success: true, message: "Ride deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};
