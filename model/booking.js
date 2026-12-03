const { Timestamp } = require('mongodb')
const mongoose = require('mongoose')

const bookingSchema = mongoose.Schema({
  guestId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:'User',
    required:true
  },
  homeId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:'Home',
    required:true
  },
  checkInDate:{
    type:Date,
    required:true
  },
  checkOutDate:{
    type:Date,
    required:true
  },
  totalPrice:{
    type:Number,
    required:true
  },
  guestCount:{
    type:Number,
    required:true,
    min:[1,'Guest count must be at least 1']  
  },
  status:{
    type:String,
    enum:['pending', 'confirmed', 'cancelled'],
    default:'pending'
  }
},{timestamps:true}
)
const Booking = mongoose.model('Booking',bookingSchema);
module.exports = Booking;