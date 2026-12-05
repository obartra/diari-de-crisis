# La llibreta: the reference designs

These are the designs the app is built from. They were made in Claude Design
from a written brief and are kept here as delivered, so the app can be checked
against them.

- [`source/`](source): the artboards (`.dc.html`) and the canvas file. They are
  made for the Claude Design canvas and do not open in a plain browser.
- [`boards/`](boards): every artboard rendered to an image by `render.py`.
- The stylesheet the artboards link to is
  [`public/llibreta.css`](../public/llibreta.css), the same file the app loads.

All names, doses, times and counts in the boards are invented sample data.

## The idea

A notebook and a rubber stamp. One ruled page per day, read top to bottom like
a ledger.

- **One accent, one meaning.** Stamp-pad violet always means a seizure: the
  stamp, the imprint it leaves, the ring round a day, the blocks in the charts.
- **Answers are written in ink.** A selected answer turns to ink and gains a
  tick, so a finished day looks written and nothing depends on colour alone.
- **Tones are for medication only:** on time, late, skipped, each paired with
  an icon and a word.
- **Type.** Besley, a Clarendon like the ones on ledgers and date stamps, for
  titles, times and numerals. Atkinson Hyperlegible Next, drawn for low-vision
  readers, for everything that is read or tapped. The floor is 18 px, with
  16 px only on week letters, tab labels and chart ticks.
- **Motion.** Three small moves, each answering a tap: the stamp presses down,
  a new imprint settles, the sheet rises. All off under reduced motion.
- **Dark theme** is carbon paper: the same tokens with new values.

## The boards

| Avui | Crisi | Patrons, no data yet | Ajustos |
| --- | --- | --- | --- |
| <img src="boards/Main.png" width="190" alt="Avui, first screen"> | <img src="boards/Crisi-oberta.png" width="190" alt="Seizure sheet just opened"> | <img src="boards/Patrons-buit.png" width="190" alt="Patrons with not enough data"> | <img src="boards/Ajustos.png" width="190" alt="Ajustos"> |

| Avui, full day | Crisi, full sheet | Historial | Patrons |
| --- | --- | --- | --- |
| <img src="boards/Avui-sencer.png" width="190" alt="Avui after logging, full length"> | <img src="boards/Crisi-sencera.png" width="190" alt="Full seizure sheet with the over-five-minutes notice"> | <img src="boards/Historial.png" width="190" alt="Historial, full length"> | <img src="boards/Patrons.png" width="190" alt="Patrons, full length"> |

Dark theme:

| Avui | Crisi | Patrons, no data yet | Ajustos |
| --- | --- | --- | --- |
| <img src="boards/Main-fosc.png" width="190" alt="Avui, dark"> | <img src="boards/Crisi-oberta-fosc.png" width="190" alt="Seizure sheet, dark"> | <img src="boards/Patrons-buit-fosc.png" width="190" alt="Patrons with not enough data, dark"> | <img src="boards/Ajustos-fosc.png" width="190" alt="Ajustos, dark"> |

The full-length dark boards:
[Avui](boards/Avui-sencer-fosc.png),
[Crisi](boards/Crisi-sencera-fosc.png),
[Historial](boards/Historial-fosc.png),
[Patrons](boards/Patrons-fosc.png).

Components and states ([dark](boards/Components-fosc.png)):

<img src="boards/Components.png" width="820" alt="Every component at its real size, with its states">

App icon and tab icons:

<img src="boards/Icona.png" width="640" alt="The app icon at several sizes and masks, and the four tab icons">

## How the app follows them

The app loads `llibreta.css` unchanged and writes its markup with the same
class names as the artboards. Colours, type, spacing and radii come only from
its tokens. The app icon is the one on the icon board.

Where the app departs from the boards:

- **Vocabulary.** The boards say "crisi". The app says "absència", the word
  the family uses.
- **The daily questions.** The boards ask how he slept, rate stress and
  tiredness, and tick off each dose of medication. The app has one list
  instead: "Dia normal", or a tick on whatever happened (late to bed, a missed
  dose, an argument). Nothing is rated or counted, so the bar that counts
  missing answers is not used, and a day is either logged or not: there is no
  half-filled compartment.
- **The seizure sheet** is shorter than the board: when, awake or asleep, how
  he knows, and two ticks for a fall or convulsions and for more than five
  minutes. Type, duration and warning are gone.
- **The week strip** shows the last seven days with today at the right, where
  the board shows Monday to Sunday. Yesterday is always one tap away and no
  future day is drawn, so the arrows next to the date are gone.
- **Medicació, not Ajustos.** Medication is not answered daily, so its section
  is gone from Avui. The fourth tab holds the current medication and nothing
  to configure, so it is named "Medicació" and carries a pill drawn to the
  same grid in place of the cog. A change is saved with its date. Each
  medicine is one line of text ("Keppra 500 mg, matí i nit"), without the
  board's separate time field.
- **Historial has no add buttons.** A tap on a day opens it.
- **Night-time reports.** A second button under the stamp logs a seizure
  someone else noticed during sleep. Such less certain entries are drawn
  dashed (imprint, day ring, legend), using the stamp colour and tokens.
- **Date and time fields** open the phone's own pickers. The boards show typed
  fields.
- **No language section.** The app is Catalan only.
- **Medication changes can be tapped** to edit them, so those rows carry the
  same arrow as the seizure rows. On the board they are plain.
- **Screens the boards do not draw** are built from the same components: the
  sheet for a medication change, the screen that creates a new diary, the
  sync line and, behind a tap on it, the two controls for whoever looks after
  the diary (send the data, copy the link), the list of seizures before and
  after each medication change, and the hint to add the app to the home
  screen.
- **Patterns.** The comparison uses the day of each seizure and the day before,
  and says so; the board's caption says 24 hours. Blocks keep the designed
  size until a column would pass about 220 px, then shrink so the chart still
  fits.
- **Home screen name.** The icon board labels the app "La llibreta". It
  installs as "Diari".

## Updating

When the design changes, replace the files in `source/` and
`public/llibreta.css`, then run `python3 design/render.py` from the repo root
(Python with Playwright and Pillow).
