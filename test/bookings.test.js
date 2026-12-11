import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { AlreadyReserved, EventFull, reserve } from "../src/bookings.js";
import { connect, initialise } from "../src/database.js";
import { makeTwoCompetingReservations } from "../test-support/competing-reservations.js";

function createDatabase(context) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "campus-event-"));
  const databasePath = path.join(directory, "test.sqlite");
  initialise(databasePath);
  const database = connect(databasePath);
  context.after(() => {
    if (database.open) {
      database.close();
    }
    fs.rmSync(directory, { recursive: true, force: true });
  });
  return { database, databasePath };
}

function setCapacity(database, capacity) {
  database.prepare("UPDATE events SET capacity = ? WHERE id = 1").run(capacity);
}

function reservationCount(database) {
  return database
    .prepare("SELECT COUNT(*) AS count FROM reservations WHERE event_id = 1")
    .get().count;
}

test("reserves an available place", (context) => {
  const { database } = createDatabase(context);
  setCapacity(database, 1);

  reserve(database, 1, "student-1", "student-1@example.invalid");

  assert.equal(reservationCount(database), 1);
});

test("refuses a reservation after capacity is reached", (context) => {
  const { database } = createDatabase(context);
  setCapacity(database, 1);
  reserve(database, 1, "student-1", "student-1@example.invalid");

  assert.throws(
    () => reserve(database, 1, "student-2", "student-2@example.invalid"),
    EventFull,
  );

  assert.equal(reservationCount(database), 1);
});

test("refuses two places for the same student", (context) => {
  const { database } = createDatabase(context);
  reserve(database, 1, "student-1", "student-1@example.invalid");

  assert.throws(
    () => reserve(database, 1, "student-1", "student-1@example.invalid"),
    AlreadyReserved,
  );

  assert.equal(reservationCount(database), 1);
});

test("serialises competing requests for the last place", async (context) => {
  const { database, databasePath } = createDatabase(context);
  setCapacity(database, 1);
  database.close();

  const outcomes = await makeTwoCompetingReservations(databasePath);

  assert.deepEqual(outcomes.sort(), ["full", "reserved"]);
  const verificationDatabase = connect(databasePath);
  assert.equal(reservationCount(verificationDatabase), 1);
  verificationDatabase.close();
});
