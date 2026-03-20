import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'db.json');

const defaultData = {
  "counters": {
    "users": 5,
    "products": 2
  },
  "users": [
    {
      "id": "1",
      "email": "admin@example.com",
      "first_name": "Admin",
      "last_name": "Root",
      "passwordHash": "$2b$10$ws3Xz04YABR2699RLrt2UOMYmhRW1jmz4xlbaw9EP4PA7dt4SZYqC",
      "role": "admin",
      "isBlocked": false,
      "createdAt": "2026-03-20T00:00:00.000Z"
    },
    {
      "id": "2",
      "email": "seller@example.com",
      "first_name": "Sally",
      "last_name": "Seller",
      "passwordHash": "$2b$10$ws3Xz04YABR2699RLrt2UOMYmhRW1jmz4xlbaw9EP4PA7dt4SZYqC",
      "role": "seller",
      "isBlocked": false,
      "createdAt": "2026-03-20T00:00:00.000Z"
    },
    {
      "id": "3",
      "email": "user@example.com",
      "first_name": "Uma",
      "last_name": "User",
      "passwordHash": "$2b$10$ws3Xz04YABR2699RLrt2UOMYmhRW1jmz4xlbaw9EP4PA7dt4SZYqC",
      "role": "user",
      "isBlocked": false,
      "createdAt": "2026-03-20T00:00:00.000Z"
    },
    {
      "id": "4",
      "email": "blocked@example.com",
      "first_name": "Boris",
      "last_name": "Blocked",
      "passwordHash": "$2b$10$ws3Xz04YABR2699RLrt2UOMYmhRW1jmz4xlbaw9EP4PA7dt4SZYqC",
      "role": "user",
      "isBlocked": true,
      "createdAt": "2026-03-20T00:00:00.000Z"
    },
    {
      "id": "5",
      "email": "admin2@example.com",
      "first_name": "Alice",
      "last_name": "Admin",
      "passwordHash": "$2b$10$ws3Xz04YABR2699RLrt2UOMYmhRW1jmz4xlbaw9EP4PA7dt4SZYqC",
      "role": "admin",
      "isBlocked": false,
      "createdAt": "2026-03-20T00:00:00.000Z"
    }
  ],
  "products": [
    {
      "id": "1",
      "title": "??????? Lenovo IdeaPad",
      "category": "electronics",
      "description": "??????? ??????? ??? ??????? ?? frontend/backend.",
      "price": 65000,
      "createdBy": "2",
      "createdAt": "2026-03-20T00:00:00.000Z"
    },
    {
      "id": "2",
      "title": "??????? ????",
      "category": "accessories",
      "description": "??????? ???? ??? ????? ? ???.",
      "price": 3500,
      "createdBy": "2",
      "createdAt": "2026-03-20T00:00:00.000Z"
    }
  ],
  "refreshTokens": []
};

function ensureDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultData, null, 2));
  }
}

function syncCounters(data) {
  const entities = ['users', 'products'];
  data.counters ??= {};

  let changed = false;

  for (const entity of entities) {
    const currentCounter = Number(data.counters[entity] ?? 0);
    const maxId = Math.max(0, ...(data[entity] ?? []).map((item) => Number(item.id) || 0));

    if (currentCounter < maxId) {
      data.counters[entity] = maxId;
      changed = true;
    } else if (data.counters[entity] == null) {
      data.counters[entity] = currentCounter;
      changed = true;
    }
  }

  return changed;
}

export function readDb() {
  ensureDb();
  const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));

  if (syncCounters(data)) {
    writeDb(data);
  }

  return data;
}

export function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

export function nextId(db, entityName) {
  db.counters ??= {};
  db.counters[entityName] = Number(db.counters[entityName] ?? 0) + 1;
  return String(db.counters[entityName]);
}
