import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { EventFull, reserve } from "../src/bookings.js";
import { connect, initialise } from "../src/database.js";

function createDatabase() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "campus-event-"));
  const databasePath = path.join(directory, "test.sqlite");
  initialise(databasePath);
  return { database: connect(databasePath), databasePath };
}

function setCapacity(database, capacity) {
  database.prepare("UPDATE events SET capacity = ? WHERE id = 1").run(capacity);
}

function reservationCount(database) {
  return database
    .prepare("SELECT COUNT(*) AS count FROM reservations WHERE event_id = 1")
    .get().count;
}

test("reserves an available place", () => {
  const { database } = createDatabase();
  setCapacity(database, 1);

  reserve(database, 1, "student-1", "student-1@example.invalid");

  assert.equal(reservationCount(database), 1);
  database.close();
});

test("refuses a reservation after capacity is reached", () => {
  const { database } = createDatabase();
  setCapacity(database, 1);
  reserve(database, 1, "student-1", "student-1@example.invalid");

  assert.throws(
    () => reserve(database, 1, "student-2", "student-2@example.invalid"),
    EventFull,
  );

  assert.equal(reservationCount(database), 1);
  database.close();
});
