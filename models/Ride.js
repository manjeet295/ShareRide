import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  passengerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  passengerName: {
    type: String,
    required: true
  },
  seats: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled'],
    default: 'confirmed'
  },
  bookedAt: {
    type: Date,
    default: Date.now
  }
});

const rideSchema = new mongoose.Schema({
  driverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  driverName: {
    type: String,
    required: true
  },
  from: {
    type: String,
    required: [true, 'Starting location is required'],
    trim: true,
    maxlength: [100, 'Starting location cannot exceed 100 characters']
  },
  to: {
    type: String,
    required: [true, 'Destination is required'],
    trim: true,
    maxlength: [100, 'Destination cannot exceed 100 characters']
  },
  date: {
    type: String,
    required: [true, 'Date is required'],
    validate: {
      validator: function(v) {
        const rideDate = new Date(v);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return rideDate >= today;
      },
      message: 'Date must be today or in the future'
    }
  },
  time: {
    type: String,
    required: [true, 'Time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide a valid time in HH:MM format']
  },
  seats: {
    type: Number,
    required: [true, 'Number of seats is required'],
    min: [1, 'Minimum 1 seat required'],
    max: [8, 'Maximum 8 seats allowed']
  },
  availableSeats: {
    type: Number,
    required: true,
    min: 0
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [1, 'Price must be at least ₹1']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  bookings: [bookingSchema],
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active'
  }
}, {
  timestamps: true
});

rideSchema.index({ from: 'text', to: 'text' });
rideSchema.index({ date: 1, status: 1 });
rideSchema.index({ driverId: 1 });

rideSchema.virtual('bookedSeats').get(function() {
  return this.bookings.reduce((total, booking) => {
    return booking.status === 'confirmed' ? total + booking.seats : total;
  }, 0);
});


rideSchema.pre('save', function(next) {
  const bookedSeats = this.bookings.reduce((total, booking) => {
    return booking.status === 'confirmed' ? total + booking.seats : total;
  }, 0);
  this.availableSeats = this.seats - bookedSeats;
  next();
});

const Ride = mongoose.model('Ride', rideSchema);

export default Ride;
