import fs from "node:fs";
import path from "node:path";

import { connect, initialise } from "../src/database.js";

const instancePath = path.resolve("instance");
const databasePath = path.join(instancePath, "campus-event.sqlite");

fs.rmSync(databasePath, { force: true });
fs.rmSync(path.join(instancePath, "outbox.log"), { force: true });

initialise(databasePath);
const database = connect(databasePath);
database
  .prepare(`
    INSERT INTO reservations (event_id, student_id, student_email)
    VALUES (?, ?, ?)
  `)
  .run(2, "student-demo", "student-demo@example.invalid");
database.close();

console.log(`Prepared demo data at ${databasePath}`);
