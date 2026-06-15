const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Prefer root .env; fallback to prisma-student-tracking/.env
const rootEnv = path.join(__dirname, '.env');
const prismaEnv = path.join(__dirname, 'prisma-student-tracking', '.env');

const envPath = fs.existsSync(rootEnv) ? rootEnv : prismaEnv;
if (fs.existsSync(envPath)) {
  const result = dotenv.config({ path: envPath });
  if (result?.error) throw result.error;
}


// Normalize DATABASE_URL for Prisma (some .env writers keep quotes).
if (process.env.DATABASE_URL) {
  process.env.DATABASE_URL = String(process.env.DATABASE_URL).replace(/^"|"$/g, '');
}



