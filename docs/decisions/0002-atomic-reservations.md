# Decision 0002: make capacity reservation atomic

This is fictional teaching evidence. The project and decision are invented for
the Campus Event case.

## Context

The application counted reservations, decided that a place remained, and then
inserted a row. Two workers could make the same decision before either insert
became visible. Sequential tests did not exercise that overlap.

## Decision

Start an SQLite `BEGIN IMMEDIATE` transaction before reading capacity. Keep the
count, decision, and insert in that transaction. A competing writer waits, then
rechecks the count after the first reservation commits.

Keep the separate database uniqueness invariant for one student per event.

## Alternatives considered

- A trigger could centralise the rule in the database but would hide important
  control flow from this small application.
- A stored remaining-place counter could support a conditional update but would
  introduce another value that must remain consistent.
- Retrying failed inserts would not repair a decision based on a stale count.

## Consequences

The choice is small and reliable for this SQLite-backed application, but it
serialises writers and may reduce throughput under heavier load. A larger
service or different database should revisit the reservation operation rather
than copy this mechanism without evidence.
