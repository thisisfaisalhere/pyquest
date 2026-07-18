# PyQuest Mission 2: Amplify the Signal

> **Status:** Approved mission UX plan  
> **Depends on:** [PyQuest Technical Foundation](technical-foundation.md)  
> **Boundary:** This document defines Mission 2’s learning journey and product
> behavior. Stack and runtime decisions remain in the technical foundation.

## Summary

Mission 2 is an 8–10 minute adventure unlocked from the navigation map after
**Restore Navigation**. Nova must strengthen a damaged Mars approach beacon from
30 to 75 so it can reveal a safe flight corridor.

The mission reinforces variables and `print()`, introduces numeric values,
addition with `+`, and updating a variable. Scaffolding appears only for
unfamiliar syntax and fades completely by the final checkpoint.

## Journey

- Introduce the beacon in the existing ship scene as a weak 30/75 signal.
- Use three checkpoints: **Tune**, **Boost**, and **Decode**.
- Preserve Nova feedback, real Python output, manual two-stage hints, sound
  preference, reduced motion, and non-punitive errors.
- Resolve the beacon into a safe approach corridor without having Nova arrive
  at Mars.
- Keep both completed missions reviewable from the map. Once Mission 3 is
  available, resolve the former atmospheric echo into its landing-telemetry
  mission node.

## Learning beats

### Tune

Teach that numbers do not use quotation marks. The learner chooses between
draggable, tappable, and keyboard-placeable `30` and `"30"` pieces to complete:

```python
signal_strength = 30
print(signal_strength)
```

The text choice runs but does not pass; Nova explains why the identical-looking
output is not a number. Success requires numeric `signal_strength == 30` and
printed output `30`.

### Boost

Teach numeric addition and updating a stored value. Carry the program into the
editor, add `boost = 20`, and offer one movable or typeable `+` piece for:

```python
signal_strength = signal_strength + boost
print(signal_strength)
```

Success requires numeric `boost == 20`, `signal_strength == 50`, and final
output `50`.

### Decode

Remove the syntax tray and prompt the learner to independently add:

```python
final_boost = 25
signal_strength = signal_strength + final_boost
print(signal_strength)
```

Success requires numeric `final_boost == 25`, `signal_strength == 75`, and final
output `75`. Harmless extra output and formatting variations remain accepted.

## Completion and progress

- Celebrate once with **Signal amplified** and reveal the safe corridor.
- Recap numbers, `+`, variable updates, and `print()`.
- Provide **Return to map**, **Replay mission**, and **Return to start**.
- Store journey progress in `ProgressV2` with per-mission drafts and a shared
  sound preference.
- Migrate valid partial and completed Mission 1 `ProgressV1` saves without
  losing code, hints, placements, completion, or sound preference.
- Returning learners resume unfinished missions directly and otherwise enter
  the journey map.

## Acceptance

- Tune works through pointer, touch, and keyboard interaction.
- Boost supports the same piece interaction or direct typing.
- Decode has no piece tray and preserves code after errors.
- The map unlocks Mission 2 only after Mission 1 completion.
- Desktop, narrow-mobile, keyboard, screen-reader, muted-sound, and
  reduced-motion experiences communicate equivalent information.
- Mission 2 does not introduce string conversion, subtraction, multiplication,
  comparisons, conditionals, or interactive input.
