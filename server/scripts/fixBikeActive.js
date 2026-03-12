// Run this script to set isActive=true for all bikes
const mongoose = require('mongoose');
const Bike = require('../models/Bike');

async function main() {
  await mongoose.connect('mongodb://localhost/rentalx', { useNewUrlParser: true, useUnifiedTopology: true });
  const result = await Bike.updateMany({}, { $set: { isActive: true } });
  console.log('Updated bikes:', result.modifiedCount);
  await mongoose.disconnect();
}

main().catch(console.error);