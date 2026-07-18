# PyQuest Mission 3 UX: Calculate the Landing Burn

> **Status:** Approved mission UX
>
> **Engineering baseline:** [Technical foundation](technical-foundation.md)
>
> **Journey position:** Mission 3, unlocked after Amplify the Signal

## Summary

Mission 3 is an 8–10 minute landing adventure that introduces subtraction and
multiplication while reinforcing numeric variables and `print()`. Nova must
protect a fuel reserve, calculate a three-second engine burn, and confirm the
remaining fuel before landing on Mars.

The checkpoints are **Reserve**, **Burn**, and **Touchdown**. The mission begins
with guided operator choices and removes the scaffold for the final calculation.

## Mission journey

- Reveal **Calculate the Landing Burn** on the journey map after Mission 2.
- Introduce one safe descent window through two concise telemetry moments.
- Start a fresh Python program and verbally recall variables, numbers, and
  `print()`.
- Execute every selected operator as real Python. Wrong but valid calculations
  retain their real output and receive objective-focused Nova feedback.
- Land Nova on Mars after the final checkpoint, then transform the journey map
  into a Martian surface scene.

## Learning beats

### Reserve

The learner chooses between randomized `+`, `-`, and `*` pieces to complete:

```python
fuel = 100
reserve = 25
usable_fuel = fuel - reserve
print(usable_fuel)
```

Success requires the named numeric variables, `usable_fuel == 75`, and a final
printed line of `75`.

### Burn

The cumulative program moves into the editor. The learner can place one of the
same randomized operator pieces or type directly:

```python
fuel_per_second = 20
burn_seconds = 3
burn_fuel = fuel_per_second * burn_seconds
print(burn_fuel)
```

Success requires the named numeric variables, `burn_fuel == 60`, and a final
printed line of `60`. Nova explicitly explains that Python writes
multiplication with `*`.

### Touchdown

The operator tray disappears. Comments ask the learner to independently add:

```python
remaining_fuel = usable_fuel - burn_fuel
print(remaining_fuel)
```

Success requires `remaining_fuel == 15` and a final printed line of `15`.
Equivalent formatting and harmless earlier output are accepted, but hard-coded
output without the named variables does not complete the checkpoint.

## Completion

- Headline: **Touchdown confirmed**
- Supporting copy: **Your Python calculations guided Nova safely onto Mars.**
- Recap subtraction, multiplication, stored calculation results, and `print()`.
- Show all three completed missions on a Mars-surface journey map.
- Keep earlier missions replayable.
- Show one quiet, non-interactive surface signal without promising Mission 4.

## Interaction and accessibility

- Operator order is randomized once and persisted with mission progress.
- Guided operators support drag, tap, click, and keyboard placement.
- A new operator choice replaces the previous target cleanly.
- Failed runs retain code, output, focus, progress, and manual hints.
- Sound remains opt-in, motion respects reduced-motion settings, and status
  updates use the existing accessible live region.

## Assumptions

- Division is deferred because `/` introduces decimal results.
- Mission 3 uses a fresh Python program rather than Mission 2 source.
- Landing is the narrative payoff for the three-mission journey.
- The surface signal is atmospheric only.
