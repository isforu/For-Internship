import mongoose from 'mongoose';

function redactUri(uri = '') {
  return uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@');
}

export async function connectDB(uriOverride) {
  const uri = uriOverride || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      'MONGODB_URI is not defined. Add your MongoDB Atlas connection string to server/.env.'
    );
  }

  mongoose.set('strictQuery', true);

  const options = {
    autoIndex: process.env.NODE_ENV !== 'production',
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
  };

  await mongoose.connect(uri, options);
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  if (process.env.NODE_ENV !== 'test') {
    console.log(`Connection URI: ${redactUri(uri)}`);
  }
  return mongoose.connection;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function getDbStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}
