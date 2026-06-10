// Use the generated Prisma client from the Prisma project folder.
// This repo contains two package.json files; Prisma is set up under ./prisma-student-tracking.
require('./loadEnv');

// Ensure Prisma gets a valid DATABASE_URL (no quotes) at runtime.
if (process.env.DATABASE_URL) {
  // .env currently includes DATABASE_URL="..." (quotes). Prisma expects a raw URL string.
  process.env.DATABASE_URL = String(process.env.DATABASE_URL).replace(/^\"|\"$/g, '');
}

// Debug: print key Prisma-related env values when running locally
console.log('Prisma env DATABASE_URL:', process.env.DATABASE_URL ? `${process.env.DATABASE_URL}`.slice(0, 120) : '<not set>');
console.log('Prisma env PRISMA_CLIENT_ENGINE_TYPE:', process.env.PRISMA_CLIENT_ENGINE_TYPE || '<not set>');

// Use the generated Prisma client from the Prisma project folder.
const { PrismaClient } = require('./prisma-student-tracking/node_modules/@prisma/client');

// Singleton PrismaClient for the whole process
const prisma = new PrismaClient();

module.exports = { prisma };




