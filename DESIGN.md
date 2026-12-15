---
name: Axis
description: Losfeld's air roll plan as a numbered method book, practised to a metronome.
colors:
  cover-yellow: "#f0b62a"
  cover-yellow-deep: "#e5a816"
  metronome-red: "#c43a2f"
  page-white: "#fafaf7"
  page-tint: "#f1efe8"
  engraving-ink: "#151515"
  ink-pressed: "#2e2d29"
  second-ink: "#47463f"
  staff-rule: "#d5d2c7"
  staff-rule-strong: "#a9a596"
  plate-navy: "#0c1523"
  plate-mint: "#63f2d0"
  plate-gold: "#ffc367"
  plate-lilac: "#c2a2ff"
typography:
  numeral:
    fontFamily: "Barlow Condensed, Bahnschrift, DIN Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(5rem, 10vw, 9rem)"
    fontWeight: 800
    lineHeight: 0.78
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  display:
    fontFamily: "Barlow Condensed, Bahnschrift, DIN Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(3rem, 6vw, 5.25rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Barlow Condensed, Bahnschrift, DIN Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2.2rem, 4.4vw, 3.9rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.005em"
  title:
    fontFamily: "Barlow Condensed, Bahnschrift, DIN Condensed, Arial Narrow, sans-serif"
    fontSize: "1.7rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.02em"
  label:
    fontFamily: "Barlow Condensed, Bahnschrift, DIN Condensed, Arial Narrow, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.08em"
  control:
    fontFamily: "Barlow Condensed, Bahnschrift, DIN Condensed, Arial Narrow, sans-serif"
    fontSize: "1.08rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.06em"
  body:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-large:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.22rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  none: "0"
  engraved: "2px"
spacing:
  gutter: "clamp(16px, 2.2vw, 28px)"
  row: "12px"
  control-gap: "12px"
  block: "34px"
  measure: "68ch"
  page: "1480px"
  page-narrow: "760px"
  page-session: "1760px"
components:
  top-bar:
    backgroundColor: "{colors.cover-yellow}"
    textColor: "{colors.engraving-ink}"
    height: "58px"
  lesson-band:
    backgroundColor: "{colors.cover-yellow}"
    textColor: "{colors.engraving-ink}"
    padding: "clamp(22px, 3vw, 40px) 0 clamp(22px, 2.6vw, 32px)"
  button-primary:
    backgroundColor: "{colors.engraving-ink}"
    textColor: "{colors.page-white}"
    typography: "{typography.control}"
    rounded: "{rounded.engraved}"
    padding: "13px 20px 12px"
  button-primary-hover:
    backgroundColor: "{colors.ink-pressed}"
    textColor: "{colors.page-white}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.engraving-ink}"
    typography: "{typography.control}"
    rounded: "{rounded.engraved}"
    padding: "13px 20px 12px"
  button-ghost-hover:
    backgroundColor: "{colors.page-tint}"
  button-ghost-on-band-hover:
    backgroundColor: "{colors.cover-yellow-deep}"
  button-pressed:
    backgroundColor: "{colors.engraving-ink}"
    textColor: "{colors.page-white}"
  button-small:
    padding: "8px 12px 7px"
  stage-choice:
    backgroundColor: "transparent"
    textColor: "{colors.engraving-ink}"
    padding: "8px 12px 7px"
    width: "9.5em"
  stage-choice-checked:
    backgroundColor: "{colors.engraving-ink}"
    textColor: "{colors.cover-yellow}"
  stage-pip:
    size: "11px"
    rounded: "{rounded.none}"
  stage-pip-on:
    backgroundColor: "{colors.engraving-ink}"
    size: "11px"
  verdict-mark:
    size: "14px"
    rounded: "{rounded.none}"
  tally-block:
    textColor: "{colors.engraving-ink}"
    padding: "5px 4px 4px"
    width: "1.9em"
  tally-block-hit:
    backgroundColor: "{colors.engraving-ink}"
    textColor: "{colors.page-white}"
  line-row:
    padding: "12px 4px 12px 0"
  line-row-hover:
    backgroundColor: "{colors.page-tint}"
  plate:
    backgroundColor: "{colors.plate-navy}"
    rounded: "{rounded.none}"
  plate-bar:
    backgroundColor: "{colors.page-white}"
    padding: "10px"
  session-clock:
    textColor: "{colors.engraving-ink}"
    typography: "{typography.numeral}"
  session-clock-soon:
    backgroundColor: "{colors.engraving-ink}"
    textColor: "{colors.page-white}"
---

# Design System: Axis

## Overview

**Creative North Star: "The Method Book"**

Axis is a printed practice book for the air: a Schirmer-yellow cover, cool white pages ruled like staff paper, engraving-black type and notation, and one metronome-red mark that says where you are right now. Every step is a numbered lesson, every page is a set of ruled rows, and every input is written as a bar of four beats. The book is read at arm's length from a second monitor while the hands stay on a controller, so the type runs big, condensed and numeric, and the page carries one thing at a time.

Density comes from rules, not boxes. Rows are separated by hairlines, sections close on a 2px ink rule, and nothing floats on a shadow. Emphasis is inversion: the selected stage, the pressed view, the block that hit the target, the last ten seconds of the clock all turn solid ink. The only colour on the paper besides ink is the yellow cover and the red "now". The flight demos sit in dark navy plates, like photographic plates bound into the book, and keep their own instrument colours.

It refuses the gamer dashboard (near-black chrome, one neon accent, a card grid) and the long catalogue scroll.

**Key Characteristics:**
- Yellow cover on the top bar and each lesson's title band; cool white work pages.
- Engraving black for all type, notation, borders and selected states.
- Red only for "now": current beat, current step, playhead.
- Barlow Condensed 800 numerals and 600 caps labels over a system-sans body, tabular figures throughout.
- Ruled rows and hairline staff lines; square, engraved controls; no shadows on paper.
- Dark flight plates with mint, gold and lilac kept inside them.

## Colors

A two-colour print job (yellow and black) on cool paper, with one red stamp and a set of dark plates bound in.

### Primary
- **Cover Yellow** (`cover-yellow`): the top bar and every lesson's title band. Also the text-selection highlight, and the active view button on a dark plate, where ink would not read. Nowhere else on paper.
- **Deep Cover Yellow** (`cover-yellow-deep`): hover on things that sit on yellow: nav underline on hover, stage choices and ghost buttons inside the band.

### Secondary
- **Metronome Red** (`metronome-red`): the one "now" signal. The beat numeral under the playhead, the playhead line and its triangle, the current step's number in a list and its "current step" label. It never marks errors, emphasis, links or calls to action.

### Neutral
- **Page White** (`page-white`): every work surface, the page body, the bar under a plate, dialog and panel fills. Cool, never cream.
- **Page Tint** (`page-tint`): hover fill for rows and ghost buttons on paper.
- **Engraving Ink** (`engraving-ink`): all type, notation strokes, control borders, focus rings, section rules, and the fill for primary, pressed, selected and hit states.
- **Pressed Ink** (`ink-pressed`): hover on a filled ink button.
- **Second Ink** (`second-ink`): ledes, notes, secondary row text, unselected tabs, score row descriptions.
- **Staff Rule** (`staff-rule`): hairlines between rows, beat lines and stick crosshairs in the score, the footer rule.
- **Strong Staff Rule** (`staff-rule-strong`): the button-row staff lines in the score and the scrollbar thumb.

### Plate colours (inside the dark plates only)
- **Plate Navy** (`plate-navy`): the demo canvas background; Lab worlds use a radial from #172d40 to it.
- **Plate Mint** (`plate-mint`): the car's nose, the "model demo" badge, the ball-cam-on state.
- **Plate Gold** (`plate-gold`): direction of travel.
- **Plate Lilac** (`plate-lilac`): the alternate path.

### Named Rules
**The Metronome Rule.** Red means "now" and nothing else. If an element is not the current beat, the current step or the playhead, it is not red.

**The Cover Rule.** Yellow is the book's cover: the top bar and the lesson band. A surface that is not a cover is page white.

**The Plate Rule.** Mint, gold and lilac live inside the dark plates and keep the same meaning on every page. They never appear on paper.

## Typography

**Display Font:** Barlow Condensed 600 and 800, self-hosted woff2 (with Bahnschrift, DIN Condensed, Arial Narrow)
**Body Font:** system-ui (with -apple-system, Segoe UI, Roboto)

**Character:** A condensed engraved sans for numbers and heads, read from across a desk, over a plain system sans for the sentences. Figures are tabular everywhere so times and counts never jitter.

### Hierarchy
- **Numeral** (800, clamp(5rem, 10vw, 9rem), 0.78): the big lesson number in the band, and the session clock (0.9 line height). The session step number runs at clamp(4.5rem, 7vw, 7.5rem). Row numbers use the same face at 1.9rem; current-step rows at clamp(3.6rem, 6vw, 5rem).
- **Display** (800, clamp(3rem, 6vw, 5.25rem), 1, uppercase): page heads such as TODAY and the settings page.
- **Headline** (800, clamp(2.2rem, 4.4vw, 3.9rem), uppercase): the lesson title in the band and the session item name. Lab page head at clamp(2.4rem, 4vw, 3.4rem).
- **Title** (800, 1.45 to 1.7rem, uppercase, 0.02em): closed sections such as In game and What the model found, Path phase heads, settings legends, pager links.
- **Label** (600, 1.25 to 1.35rem, uppercase, 0.08em): section heads that carry a time on the right (Warm-up 10:00), the stand head over the score, the session step counter.
- **Control** (600, 0.95 to 1.2rem, uppercase, 0.06em): buttons, nav, tabs, stage choices, verdict words, plate bar controls.
- **Body** (400, 1.0625rem, 1.5): sentences. Ledes and notes in second ink, max 68ch; claims 72ch.
- **Body Large** (400, 1.22rem, 1.45): the step's goal; the session cue runs clamp(1.2rem, 1.6vw, 1.5rem) at 46ch.
- **Score type** (SVG): beat numerals 600 23px, button keys 800 22px, row descriptions system sans 500 13px.

### Named Rules
**The Arm's Length Rule.** Anything read during play (step number, clock, beat numerals, count) is Barlow Condensed 800 at headline size or larger. Body sans is for reading before or after a rep, not during one.

**The Tabular Rule.** Figures are tabular everywhere; times are mm:ss in the condensed face.

## Layout

One page width, `page` (1480px), inset by the fluid `gutter`. Settings and the session summary use `page-narrow` (760px); the session view widens to `page-session` (1760px) and hides the footer, because it lives on a second screen.

Pages are a head (display title, a 2px ink rule beneath) followed by a two-column split: the ruled practice rows or study text on the left (about 1.12fr), the score above its plate on the right, sticky 16px from the top. The session is the same split at 1.25fr to 1fr. Path lays its five phases in five columns, dropping to three at 1200px, two at 980px and one at 640px. Below 980px every split stacks and the sticky stand releases. Below 640px the score scrolls sideways at a 560px minimum rather than shrinking past legibility, the session keypad goes from 11 to 6 columns, and the session key hints hide.

Rhythm is the ruled row: 12px vertical padding per row, 34px between blocks, 12px between buttons in an action row, 8 to 10px inside plate bars. Sentences hold to 68ch.

## Elevation & Depth

Flat. Paper surfaces carry no shadows; hierarchy comes from rule weight and inversion. A 1px ink rule opens a list, 1px staff rules separate its rows, a 2px ink rule closes a head or a section, and a 6px ink double bar ends a score. Depth exists only inside the plates, which are rendered 3D content.

### Named Rules
**The Engraved Rule.** Separate with a rule, emphasise by filling with ink. Never lift a paper surface with a shadow.

## Shapes

Square and engraved. Controls carry a 1.5px ink border and a 2px corner; plates, stage pips, verdict marks and tally blocks are fully square. Segmented groups (plate views, Lab drills, Lab camera views) butt their buttons together by dropping the left border. Keyboard keys are drawn with a 3px bottom border, like a key cap in a manual. Nothing is a pill, and nothing is rounded beyond 2px.

## Components

### Top bar (the cover)
- **Style:** cover yellow, 1px ink bottom rule, 58px minimum height. AXIS wordmark at 800 1.9rem, 0.06em tracking.
- **Nav:** Today, Path, Lab in control caps at 1.2rem. Hover draws a 4px deep-yellow underline; the current page has a 4px ink underline.
- **Right side:** the air roll setting in control caps, then Settings in a 1.5px ink box that inverts to ink with yellow text on hover.
- **Mobile:** wraps to two lines under 640px and drops the air roll text.

### Lesson band
- **Style:** cover yellow under the bar, 2px ink bottom rule. Three columns: the lesson numeral, then the headline and goal, then the stage choices aligned right and bottom.
- **Stage choices:** a fieldset of three radio labels (Learning, Consistent, In matches), each a 1.5px ink box at 9.5em minimum. Hover fills deep yellow; checked fills ink with yellow text. Under 980px they move to a row under the title.

### Stage marks
Three 11px square pips with a 1.5px ink border; filled ink for each stage reached. The stage name is in the title and in screen-reader text, so the mark never relies on fill alone.

### Verdict marks
A 14px square with a 2px ink border before the verdict word: solid for Agrees, half filled for Partly, struck through on the diagonal for Disagrees, open for Model finding. Shape and word always appear together.

### Buttons
- **Shape:** square with an engraved 2px corner, 1.5px ink border.
- **Primary:** ink fill, page-white text, control caps; hover lightens to pressed ink.
- **Ghost:** transparent with ink text; hover fills page tint, or deep yellow on the band.
- **Pressed / selected:** ink fill (`aria-pressed`, Lab `active`).
- **Small:** 0.95rem, 8px 12px 7px.
- **Session:** clock button at 1.4rem, 16px 26px 15px; rep keypad buttons are 800 numerals at 1.5rem.
- **Disabled:** 45% opacity, not-allowed cursor.
- **On a plate:** dark translucent navy with light text and a #3a4d66 border; active is cover yellow.

### Lines lists
The method book's contents. A 1px ink rule on top, then grid rows: right-aligned number, title, time, stage mark. 1px staff rule between rows, page tint on hover. The current step's number turns red and gets a red "current step" label under the title. The big variant carries the current step on Today, with a numeral at clamp(3.6rem, 6vw, 5rem) and the title in headline caps. Optional steps add an upright "optional" note in second ink.

### Input score
The signature. One SVG bar of four beats per revolution. Beat numerals across the top (beat 1 darker), 2px ink bar lines, 1px staff beat lines, and a 2px plus 6px double bar at the end. The Stick row draws a circle per beat like a chord diagram: a dot where the stick is on the beat, a 4px ink stroke and arrowhead for where it goes, a hollow dot for centred. Button rows below sit on strong staff lines: a 9px ink line while held, like a pedal line, a 3px chevron accent for a press under 0.1s. A red playhead line with a red triangle moves through the bar, and the beat numeral it is in turns red.

### Session view
The second screen. A step bar (Step 2 of 4) and key hints, 2px ink rule beneath. Left: the step numeral and headline name, the cue, then the clock between a 2px ink rule and a staff rule, with a large Start/Pause button. Under 10 seconds the clock inverts to an ink block with page-white numerals. Below: the 0 to 10 rep keypad and the logged blocks. Right: the plate at 16:9. A 2px-ruled foot names what comes next.

### Tallies
Blocks of ten logged as 1.5px ink squares with the count in 800 numerals; a block that reached the target fills ink.

### Plates
The flight demo. Plate navy, 1px ink border, square, canvas at 16:10 (16:9 in session). Mirrored horizontally for right air roll. Below it, a page-white plate bar on a 1px ink rule with Pause, Restart, speed, segmented views and a time readout in second ink. In the Lab, the plate carries its own overlay: mint "model demo" badge, view switches, a colour legend with line swatches, and readouts in light condensed caps.

### Tabs and pager
Lesson tabs and Lab tabs are control caps in second ink with a 4px transparent underline; hover turns ink, selected gets the 4px ink underline. The pager closes a lesson on a 2px ink rule: previous, All steps, next in 800 caps, underline on hover.

### Inputs
Selects and fields take the button frame: 1.5px ink border, 2px corner, page-white fill, a drawn ink chevron in the Lab. Radios and ranges use `accent-color` ink. File pickers use a control-caps button with the same 2px corner that inverts on hover.

### States
- **Focus:** 3px ink outline, 2px offset, on everything, including the hidden stage radios through their labels.
- **Hover:** page tint on paper, deep yellow on yellow, link underline thickens from 1px to 2px.
- **Current page or tab:** 4px ink underline.
- **Selected, pressed, hit:** ink fill.
- **Now:** red (see The Metronome Rule).
- **Soon:** the session clock inverts in its last 10 seconds.
- **Motion:** buttons ease background and colour over 0.15s; reduced motion removes interface transitions. Flight demos are content and keep moving.

## Do's and Don'ts

### Do:
- **Do** keep red for now: the beat under the playhead, the playhead, the current step's number and label.
- **Do** put yellow only on the top bar and lesson bands; work happens on cool page white.
- **Do** separate with rules (1px staff between rows, 2px ink to close a section) and emphasise by filling with ink.
- **Do** set numbers, times and counts in Barlow Condensed 800 with tabular figures, big enough to read from the game screen.
- **Do** pair every state colour or fill with a shape or a word: pips with stage names, verdict marks with verdict words, red numerals with position.
- **Do** keep the plates dark navy with mint for the nose, gold for travel, lilac for the alternate, and the same meaning on every page.
- **Do** write a new input pattern as a score bar of four beats before inventing another diagram.

### Don't:
- **Don't** use red for errors, warnings, links, calls to action or decoration.
- **Don't** turn the paper cream or warm; page white stays cool.
- **Don't** add drop shadows, floating cards or a card grid to paper surfaces.
- **Don't** round controls past 2px or use pills.
- **Don't** add small uppercase kicker labels above headings; the heading and its number carry the section.
- **Don't** bring mint, gold or lilac onto the page, or use a neon accent on dark chrome outside the plates.
- **Don't** let colour alone carry a verdict, a stage or a stick position.
