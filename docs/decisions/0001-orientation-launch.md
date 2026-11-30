# Decision 0001: launch for orientation

Status: accepted on 8 September 2025 in the fictional project chronology.

## Context

The orientation team needs a small reservation service for two campus events.
The team has limited operating time and expects modest traffic, but the visible
place count must remain trustworthy.

## Decision

Launch the server-rendered application with SQLite. Keep booking rules in one
small module and retain direct SQL so behaviour can be inspected and diagnosed.

## Consequences

- Deployment and recovery remain simple.
- Database constraints must protect rules that application checks alone cannot.
- A successful demonstration is not evidence about every operating condition.
- Logging and operating guidance must evolve with the risks we discover.
