const dns = require('dns');
const mongoose = require('mongoose');
const env = require('./env');

let memoryServer = null;

function maskMongoUri(uri) {
  return uri.replace(/\/\/([^:@/]+):([^@/]+)@/, '//$1:***@');
}

async function connectWithSrvFallback(uri, options) {
  try {
    await mongoose.connect(uri, options);
  } catch (err) {
    const isSrvDnsError =
      uri.startsWith('mongodb+srv://') &&
      err &&
      (err.code === 'ECONNREFUSED' || err.code === 'ETIMEOUT') &&
      err.syscall === 'querySrv';
    if (!isSrvDnsError) throw err;

    console.warn('Local DNS failed for SRV lookup; retrying with public DNS (8.8.8.8, 1.1.1.1)...');
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    await mongoose.connect(uri, options);
  }
}

/**
 * Connects to MongoDB using MONGODB_URI.
 * Falls back to mongodb-memory-server in development if local MongoDB is unavailable.
 */
async function connectDB() {
  try {
    await connectWithSrvFallback(env.mongodbUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return;
  } catch (err) {
    if (!env.useInMemoryFallback) {
      console.error('MongoDB connection failed:', err.message);
      throw err;
    }
    console.warn(
      `Could not connect to MongoDB at ${maskMongoUri(env.mongodbUri)} (${err.message}). Starting in-memory MongoDB fallback...`
    );
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const uri = memoryServer.getUri();
  await mongoose.connect(uri);
  console.log(`In-memory MongoDB started and connected: ${uri}`);
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
