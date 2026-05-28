# Prisma + Neon PostgreSQL Setup (Node.js)

Complete beginner-friendly setup using Prisma 7 ORM with Neon PostgreSQL.

---

# 1. Initialize Prisma

Run this command inside your project:

```bash
npx prisma init
```

This creates:

```bash
prisma/
.env
```

---

# 2. Install Dependencies

## Prisma Dev Dependency

```bash
npm install -D prisma
```

## Runtime Dependencies

```bash
npm install @prisma/client
npm install @prisma/adapter-neon
```

---

# 3. Setup Environment Variables

Create/update `.env`

```env
DATABASE_URL="postgresql://neondb_owner:password@ep-example.us-east-1.aws.neon.tech/neondb?sslmode=require"

DIRECT_URL="postgresql://neondb_owner:password@ep-example.us-east-1.aws.neon.tech/neondb?sslmode=require"
```

---

# 4. Prisma Config Setup

Create/update:

```bash
prisma.config.ts
```

## prisma.config.ts

```ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.DIRECT_URL,
  },
});
```

---

# 5. Setup Prisma Schema

Create/update:

```bash
prisma/schema.prisma
```

## schema.prisma

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}
```

---

# 6. Create Your First Model

Example User model:

```prisma
model User {
  id        String   @id @default(cuid())
  name      String
  email     String   @unique
  createdAt DateTime @default(now())
}
```

---

# 7. Run Migration

Create database tables:

```bash
npx prisma migrate dev --name init
```

---

# 8. Generate Prisma Client

```bash
npx prisma generate
```

---

# 9. Create Prisma Database Connection

## `config/db.js`

```js
import "dotenv/config";

import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing in .env");
}

const adapter = new PrismaNeon({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
  log:
    process.env.NODE_ENV === "development"
      ? ["query", "warn", "error"]
      : ["error"],
});

const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log("DB Connected via Prisma");
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    process.exit(1);
  }
};

const disconnectDB = async () => {
  await prisma.$disconnect();
};

export { prisma, connectDB, disconnectDB };
```

---

# 10. Use in Server

## `server.js`

```js
import express from "express";
import { connectDB } from "./config/db.js";

const app = express();

await connectDB();

app.get("/", (req, res) => {
  res.send("Server Running");
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
```

---

# 11. Common Prisma Commands

## Generate Prisma Client

```bash
npx prisma generate
```

## Create Migration

```bash
npx prisma migrate dev --name migration_name
```

## Open Prisma Studio

```bash
npx prisma studio
```

## Reset Database

```bash
npx prisma migrate reset
```

---

# 12. Project Structure

```bash
project/
│
├── prisma/
│   └── schema.prisma
│
├── config/
│   └── db.js
│
├── .env
├── prisma.config.ts
├── server.js
└── package.json
```

---

# 13. Important Notes

- Use `DATABASE_URL` for application connection.
- Use `DIRECT_URL` for Prisma migration.
- Always run:

```bash
npx prisma generate
```

after changing schema.

- For production:

```bash
NODE_ENV=production
```

---

# 14. Useful Prisma Features

- Type-safe database queries
- Auto-generated models
- Migration system
- PostgreSQL/MySQL/MongoDB support
- Great for MERN & Next.js projects
