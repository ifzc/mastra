---
'@mastra/playground-ui': patch
---

`CardStageBar` now asks for confirmation before it moves a card. Clicking the previous or next phase, or picking a phase from the stage menu, opens a dialog that names the target phase and says what the move does. `onMove` runs only after the user confirms, so a click meant to inspect a phase no longer starts or stops work on the card.
