# Duplicate reservation incident

This is fictional teaching evidence.

## Observation

The organiser list contained two reservations for the same student and event.
Both used the same student ID. The application had reported success twice.

## Investigation record

- Repeating the request reproduced the duplicate.
- The availability check protected capacity but did not check student identity.
- The database allowed both rows because it contained no corresponding
  invariant.

## Response

The team added a unique index on `(event_id, student_id)` and translated the
resulting constraint error into an explicit `AlreadyReserved` outcome.

## Remaining uncertainty

This correction addresses duplicate identity. It does not establish that every
other booking rule is protected by an equivalent database invariant.
