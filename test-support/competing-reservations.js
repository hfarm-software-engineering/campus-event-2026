import { Worker } from "node:worker_threads";

function attemptReservation(databasePath, studentNumber, barrier) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL("./reservation-worker.js", import.meta.url),
      {
        workerData: { barrier, databasePath, studentNumber },
      },
    );
    worker.once("message", resolve);
    worker.once("error", reject);
    worker.once("exit", (code) => {
      if (code !== 0) {
        reject(new Error(`Reservation worker stopped with exit code ${code}`));
      }
    });
  });
}

export function makeTwoCompetingReservations(databasePath) {
  const barrier = new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT);
  return Promise.all([
    attemptReservation(databasePath, 1, barrier),
    attemptReservation(databasePath, 2, barrier),
  ]);
}

