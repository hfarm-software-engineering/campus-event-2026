export class EventNotFound extends Error {}

export class EventFull extends Error {}

export class AlreadyReserved extends Error {}

function findAvailability(database, eventId) {
  return database
    .prepare(`
      SELECT events.capacity, COUNT(reservations.id) AS reserved
      FROM events
      LEFT JOIN reservations ON reservations.event_id = events.id
      WHERE events.id = ?
      GROUP BY events.id
    `)
    .get(eventId);
}

export function reserve(database, eventId, studentId, email, synchronise) {
  console.info(`reservation requested event=${eventId} student=${studentId}`);
  if (synchronise !== undefined) {
    synchronise();
  }

  database.exec("BEGIN IMMEDIATE");

  try {
    const availability = findAvailability(database, eventId);

    if (availability === undefined) {
      console.warn(`reservation rejected missing_event event=${eventId}`);
      throw new EventNotFound();
    }

    if (availability.reserved >= availability.capacity) {
      console.info(`reservation rejected full event=${eventId}`);
      throw new EventFull();
    }

    database
      .prepare(`
        INSERT INTO reservations (event_id, student_id, student_email)
        VALUES (?, ?, ?)
      `)
      .run(eventId, studentId, email);
    database.exec("COMMIT");
  } catch (error) {
    if (database.inTransaction) {
      database.exec("ROLLBACK");
    }

    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      console.info(
        `reservation rejected duplicate event=${eventId} student=${studentId}`,
      );
      throw new AlreadyReserved("Student already reserved this event", {
        cause: error,
      });
    }

    throw error;
  }

  console.info(`reservation recorded event=${eventId} student=${studentId}`);
}
