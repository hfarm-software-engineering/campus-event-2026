export class EventNotFound extends Error {}

export class EventFull extends Error {}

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

export function reserve(database, eventId, studentId, email) {
  console.info(`reservation requested event=${eventId} student=${studentId}`);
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
  console.info(`reservation recorded event=${eventId} student=${studentId}`);
}
