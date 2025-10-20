# Contributing

Campus Event is a small application, but changes still need enough evidence for
another person to understand and review them.

## Before changing code

- State the observed problem rather than guessing at a cause.
- Identify the behaviour that must remain unchanged.
- Keep the change small enough to review in one sitting.

## Review expectations

A review should consider:

- whether names expose the decision being made;
- whether database changes protect the relevant rule;
- whether failure paths are explicit;
- whether evidence demonstrates the claimed behaviour;
- whether operating or maintenance guidance also needs to change.

Passing checks support a decision; they do not prove that every important risk
has been tested.

## Shared-data changes

When a rule depends on reading and then writing shared data, reviewers must ask
whether another worker can change the decision between those operations.

- Keep the decision and write inside one explicit transaction when they must be
  atomic.
- Add a test that overlaps operations for a contested resource; sequential
  tests do not establish concurrent behaviour.
- Record the locking, throughput, and failure trade-offs for the chosen data
  store.
