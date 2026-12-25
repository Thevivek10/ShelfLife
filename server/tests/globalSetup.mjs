import { MongoMemoryServer } from 'mongodb-memory-server';

// One temporary MongoDB for the whole run. Tests never use the database in .env.
export default async function globalSetup() {
  const mongoServer = await MongoMemoryServer.create();
  process.env.TEST_MONGO_URI = mongoServer.getUri();
  process.env.JWT_SECRET = 'only-for-tests';

  return () => mongoServer.stop();
}
