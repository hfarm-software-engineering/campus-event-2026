# Issue 184: retry produced two reservations

This is fictional teaching evidence. The reporter and incident are invented for
the Campus Event case.

## Report

> I pressed Reserve, waited, and saw no confirmation. I pressed it again and
> then received two confirmation emails. My account shows two reservations for
> the same event.

## Observed

- One student identifier appears twice for the same event.
- Two reservation requests for that student were logged close together.
- Both requests recorded a successful outcome.

## Status

Closed after the one-place-per-student invariant was added.

