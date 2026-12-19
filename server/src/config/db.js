const mongoose = require('mongoose');

/**
 * Connects to MongoDB at `uri`. When no URI is configured (local preview/dev),
 * starts a real in-memory MongoDB instance instead — same Mongoose models,
 * data is simply not persisted after restart. Production should always set
 * MONGODB_URI (e.g. MongoDB Atlas).
 */
async function connectDB(uri) {
  if (uri) {
    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
    return;
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  const mem = await MongoMemoryServer.create({
    instance: { storageEngine: 'wiredTiger' },
  });
  await mongoose.connect(mem.getUri());
  console.log('MongoDB (in-memory) started — set MONGODB_URI for persistent storage');
}
module.exports = connectDB;
