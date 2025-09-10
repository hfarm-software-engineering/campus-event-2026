import express from "express";
import path from "node:path";

import {
  AlreadyReserved,
  EventFull,
  EventNotFound,
  reserve,
} from "./bookings.js";
import { connect, initialise } from "./database.js";
import { recordConfirmation } from "./notifications.js";

export function createApp({ databasePath = "instance/campus-event.sqlite" } = {}) {
  const app = express();
  const instancePath = databasePath === ":memory:" ? "instance" : path.dirname(databasePath);
  initialise(databasePath);
  const database = connect(databasePath);

  app.set("view engine", "ejs");
  app.use(express.static("public"));
  app.use(express.urlencoded({ extended: false }));

  app.get("/", (_request, response) => {
    const events = database
      .prepare(`
        SELECT events.id, events.title, events.starts_at,
               events.capacity - COUNT(reservations.id) AS remaining
        FROM events
        LEFT JOIN reservations ON reservations.event_id = events.id
        GROUP BY events.id
        ORDER BY events.starts_at
      `)
      .all();
    response.render("events", { events });
  });

  app.get("/events/:eventId", (request, response) => {
    const event = database
      .prepare(`
        SELECT events.id, events.title, events.starts_at, events.capacity,
               events.capacity - COUNT(reservations.id) AS remaining
        FROM events
        LEFT JOIN reservations ON reservations.event_id = events.id
        WHERE events.id = ?
        GROUP BY events.id
      `)
      .get(request.params.eventId);

    if (event === undefined) {
      response.sendStatus(404);
      return;
    }

    response.render("event", { event, message: request.query.message });
  });

  app.post("/events/:eventId/reservations", (request, response) => {
    try {
      reserve(
        database,
        request.params.eventId,
        request.body.studentId,
        request.body.email,
      );
    } catch (error) {
      if (error instanceof EventNotFound) {
        response.sendStatus(404);
        return;
      }
      if (error instanceof EventFull) {
        response.redirect(`/events/${request.params.eventId}?message=This+event+is+full.`);
        return;
      }
      if (error instanceof AlreadyReserved) {
        response.redirect(
          `/events/${request.params.eventId}?message=You+already+have+a+place+at+this+event.`,
        );
        return;
      }
      throw error;
    }

    recordConfirmation(instancePath, request.body.email, request.params.eventId);
    response.redirect(`/events/${request.params.eventId}?message=Your+place+is+reserved.`);
  });

  app.post("/reservations/:reservationId/cancel", (request, response) => {
    const reservation = database
      .prepare("SELECT event_id FROM reservations WHERE id = ?")
      .get(request.params.reservationId);

    if (reservation === undefined) {
      response.sendStatus(404);
      return;
    }

    database
      .prepare("DELETE FROM reservations WHERE id = ?")
      .run(request.params.reservationId);

    response.redirect(`/events/${reservation.event_id}`);
  });

  app.get("/organiser/events/:eventId/reservations", (request, response) => {
    const event = database
      .prepare("SELECT id, title, capacity FROM events WHERE id = ?")
      .get(request.params.eventId);

    if (event === undefined) {
      response.sendStatus(404);
      return;
    }

    const reservations = database
      .prepare(`
        SELECT id, student_id, student_email, created_at
        FROM reservations
        WHERE event_id = ?
        ORDER BY created_at, id
      `)
      .all(request.params.eventId);

    response.render("organiser", { event, reservations });
  });

  return app;
}
