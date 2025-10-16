import { parentPort, workerData } from "node:worker_threads";

import { EventFull, reserve } from "../src/bookings.js";
import { connect } from "../src/database.js";

function waitForBothRequests() {
  const state = new Int32Array(workerData.barrier);
  const arrivals = Atomics.add(state, 0, 1) + 1;
  if (arrivals < 2) {
    Atomics.wait(state, 0, arrivals, 5_000);
  } else {
    Atomics.notify(state, 0);
  }
}

const database = connect(workerData.databasePath);

try {
  const student = `student-${workerData.studentNumber}`;
  reserve(
    database,
    1,
    student,
    `${student}@example.invalid`,
    waitForBothRequests,
  );
  parentPort.postMessage("reserved");
} catch (error) {
  if (error instanceof EventFull) {
    parentPort.postMessage("full");
  } else {
    throw error;
  }
} finally {
  database.close();
}

