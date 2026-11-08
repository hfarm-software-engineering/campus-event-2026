# Review record: extract reservation logic

This is fictional teaching evidence. The participants and conversation are
invented for the Campus Event case.

**Campus Event Developer**

The reservation route currently mixes request handling, capacity rules, SQL,
and response messages. This change extracts the application rule into an
ordinary JavaScript function without intentionally changing behaviour.

**Campus Event Reviewer**

The separation makes the capacity decision easier to inspect and test. Please
keep the errors specific enough that the route can preserve the current student
messages.

**Campus Event Developer**

Added `EventNotFound` and `EventFull`; the route translates each into the same
HTTP result as before.

**Review outcome:** approved as a behaviour-preserving refactor.
