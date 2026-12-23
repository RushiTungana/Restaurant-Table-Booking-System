const mongoose = require('mongoose');
const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  city: { type: String, enum: ['Hyderabad', 'Visakhapatnam'], required: true },
  area: { type: String, required: true },
  cuisine: { type: String, required: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  price: { type: String, default: '₹700 for two' },
  rating: { type: Number, default: 4.5 },
  capacity: { type: Number, default: 40 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model('Restaurant', restaurantSchema);
