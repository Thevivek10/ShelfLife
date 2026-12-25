const mongoose = require('mongoose');

async function connectDB(uri) {
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.name}`);

  // Mongoose reconnects by itself; these messages only make a drop visible
  mongoose.connection.on('disconnected', () => console.warn('MongoDB connection lost'));
  mongoose.connection.on('connected', () => console.log('MongoDB reconnected'));
}

module.exports = connectDB;
