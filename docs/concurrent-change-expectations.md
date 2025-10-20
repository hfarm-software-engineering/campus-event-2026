# Concurrent change expectations

This application may run in more than one process. A booking rule is therefore
not safe merely because JavaScript executes one callback at a time inside one
process.

For code that reads state and then writes a decision:

1. identify the invariant being protected;
2. test sequential success and rejection paths;
3. add a coordinated competing-operation test when overlap could change the
   decision;
4. keep the read and write within an appropriate database transaction;
5. record the operating assumption and the remaining trade-off.

Campus Event uses `BEGIN IMMEDIATE` so one SQLite writer acquires the write lock
before counting reservations. This favours a small, inspectable correction. It
also serialises writers, so a future increase in write volume should trigger a
fresh database and deployment decision rather than an automatic extension of
the current choice.
