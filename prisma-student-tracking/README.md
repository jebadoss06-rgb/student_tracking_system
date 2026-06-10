# Prisma Student Tracking (PostgreSQL)

This folder contains a Prisma schema for a simple student tracking domain:
- `Student`
- `Attendance`
- `Grade`

## Prerequisites
- PostgreSQL running locally
- `psql` access or any PostgreSQL credentials

## Setup
```bash
cd prisma-student-tracking
npm install
```

Update `.env` if your PostgreSQL user/password/port/db name differ.

## Create tables
```bash
npx prisma migrate dev --name init
```

## Seed sample data
```bash
npm run seed
```

## Generate Prisma client (usually done automatically)
```bash
npm run prisma:generate
```

