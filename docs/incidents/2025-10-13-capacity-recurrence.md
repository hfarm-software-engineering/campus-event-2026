# Capacity recurrence after the duplicate fix

This is fictional teaching evidence.

## Observation

An event with one remaining place ended with two reservations from different
students. The duplicate-reservation constraint did not apply because the
student IDs differed.

The deployed service ran two application workers. Their logs showed both
workers reading one remaining place before either insert completed.

## Evidence preserved

```text
10:14:03.112 reservation requested event=1 student=student-17
10:14:03.114 reservation requested event=1 student=student-42
10:14:03.120 reservation recorded event=1 student=student-17
10:14:03.123 reservation recorded event=1 student=student-42
```

The three automated tests passed. They covered one successful reservation, one
later request after capacity was reached, and duplicate student identity. None
made two workers decide from the same earlier count.

## Immediate decision

Pause additional reservations for the affected event, preserve the database and
logs, and reproduce the overlap before choosing a correction.
