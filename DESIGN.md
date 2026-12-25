---
name: Fabio Elizandro
description: Every post drawn as its sentences, one full stop each, on a quiet lavender ground by day and a violet night.
colors:
  ground: "#F4F1FB"
  fill: "#EAE4F7"
  line: "#D8CFEF"
  ink: "#1D1438"
  ink-2: "#564B79"
  accent: "#4A2CA3"
  mark: "#4A2CA3"
  mark-soft: "#C6B9EC"
  unread: "#9280D0"
  reader: "#F0AC00"
  select: "#D5C9F5"
  loose: "#8B74DC"
  code-key: "#4A2CA3"
  code-string: "#155236"
  code-value: "#841D5E"
  code-type: "#134E7C"
  code-comment: "#4C4269"
  night-ground: "#1A1230"
  night-fill: "#261B45"
  night-line: "#3A2D63"
  night-ink: "#EAE5F6"
  night-ink-2: "#ACA2CC"
  night-accent: "#C6B6FA"
  night-mark: "#B29DF2"
  night-mark-soft: "#4B3D7B"
  night-unread: "#6B5AA5"
  night-reader: "#F7C548"
  night-select: "#4B3C82"
  night-code-string: "#9BD6B4"
  night-code-value: "#F2AED2"
  night-code-type: "#9CCBF0"
  night-code-comment: "#B6ADD4"
  end-ground: "#2B1B66"
  end-ink: "#F1EDFC"
  end-ink-2: "#C3B8EA"
  end-accent: "#E3DAFF"
  end-mark: "#BCA9F6"
  end-mark-soft: "#6A55B8"
  night-end-ground: "#36246F"
  night-end-ink-2: "#CBC1EE"
  night-end-mark-soft: "#7A66C6"
typography:
  display:
    fontFamily: "'Literata Display', 'Display Fallback', 'Display Android', Georgia, 'Times New Roman', serif"
    fontSize: "min(max(1.625rem, 10.1vw), clamp(2.375rem, calc(var(--column) / 15.6), 4rem))"
    fontWeight: 300
    lineHeight: 1.04
    letterSpacing: "-0.026em"
  headline:
    fontFamily: "'Literata Display', 'Display Fallback', 'Display Android', Georgia, 'Times New Roman', serif"
    fontSize: "min(max(1.375rem, 8.8vw), clamp(1.75rem, 1.55rem + 0.85vw, 2.25rem))"
    fontWeight: 300
    lineHeight: 1.15
    letterSpacing: "-0.018em"
  title:
    fontFamily: "Literata, 'Text Fallback', 'Text Android', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.25rem, 1.18rem + 0.22vw, 1.375rem)"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.006em"
  row:
    fontFamily: "'Literata Display', 'Display Fallback', 'Display Android', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.375rem, 1.2rem + 0.7vw, 1.75rem)"
    fontWeight: 300
    lineHeight: 1.2
    letterSpacing: "-0.014em"
  entry:
    fontFamily: "'Literata Display', 'Display Fallback', 'Display Android', Georgia, 'Times New Roman', serif"
    fontSize: "min(max(1.375rem, 8.2vw), clamp(1.625rem, 1.3rem + 1.2vw, 2.25rem))"
    fontWeight: 300
    lineHeight: 1.14
    letterSpacing: "-0.018em"
  hello:
    fontFamily: "Literata, 'Text Fallback', 'Text Android', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.25rem, 1.17rem + 0.35vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "-0.006em"
  quotation:
    fontFamily: "'Literata Display', 'Display Fallback', 'Display Android', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.375rem, 1.25rem + 0.55vw, 1.625rem)"
    fontWeight: 300
    lineHeight: 1.42
    letterSpacing: "-0.008em"
  body:
    fontFamily: "Literata, 'Text Fallback', 'Text Android', Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.125rem, 1.07rem + 0.24vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "'Hanken Grotesk', 'Sans Fallback', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.35
  label-small:
    fontFamily: "'Hanken Grotesk', 'Sans Fallback', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1
  code:
    fontFamily: "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "clamp(0.875rem, 0.495rem + 0.595vw, 1rem)"
    fontWeight: 400
    lineHeight: 1.65
rounded:
  image: "0.375rem"
  code: "0.5rem"
  say: "0.875rem"
  full: "999px"
spacing:
  gutter: "clamp(1.25rem, 5vw, 4rem)"
  measure: "42rem"
  rail: "clamp(11rem, 17vw, 15rem)"
  gap: "clamp(3rem, 6vw, 6rem)"
  page: "88rem"
  target: "2.75rem"
components:
  nav-link:
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    height: "{spacing.target}"
    padding: "0 0.75rem"
  nav-link-active:
    textColor: "{colors.ink}"
  score-mark:
    backgroundColor: "{colors.mark}"
    rounded: "{rounded.full}"
  score-mark-unread:
    backgroundColor: "{colors.unread}"
  score-mark-reader:
    backgroundColor: "{colors.reader}"
  say:
    backgroundColor: "{colors.end-ground}"
    textColor: "{colors.end-ink}"
    rounded: "{rounded.say}"
    padding: "0.75rem 1rem 0.8125rem"
  code-block:
    backgroundColor: "{colors.fill}"
    textColor: "{colors.ink}"
    typography: "{typography.code}"
    rounded: "{rounded.code}"
    padding: "0 1.5rem 1.375rem"
  code-button:
    textColor: "{colors.accent}"
    typography: "{typography.label-small}"
    height: "{spacing.target}"
    padding: "0 0.75rem"
  quotation:
    textColor: "{colors.accent}"
    typography: "{typography.quotation}"
  way-back:
    textColor: "{colors.accent}"
    typography: "{typography.label}"
  whisper:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "0.6875rem 1.125rem"
  end:
    backgroundColor: "{colors.end-ground}"
    textColor: "{colors.end-ink}"
---

# Design System: Fabio Elizandro

## Overview

**Creative North Star: "The Score"**

A post is a run of sentences, and every sentence ends in a full stop. Take the words away and the full stops that are left are a picture of the piece: its score. The site is drawn with that picture. It stands where another blog would put a thumbnail, a table of contents, a progress bar and a decoration, and it is true to the text in every one of those places.

Around it everything is quiet. One ground carries the page from edge to edge, with no cards, sheets or panels on it. Titles are large and light, text is a sturdy serif at a comfortable size, and what the site says about the writing is set in a small grotesque. The mood is clean and zen; the boldness is all in the dots.

**Key characteristics**

- One mark, the full stop, drawn at many sizes. It always stands for something that can be named.
- Violet on lavender by day, lavender on violet by night, and one warm yellow dot that is the reader.
- Light, large serif titles closed by a full stop, always broken into the same lines wherever they appear.
- One gesture: a full stop that grows, and gathers again. It answers a hand, turns the theme, closes the page and opens the next.
- Nothing in the text moves while it is being read.

## Colors

Two palettes share one set of names through `light-dark()`. Night is chosen by eye and measured, not the day turned over.

- **Ground**: a quiet lavender, or a deep violet at night. The only surface of a page.
- **Fill** and **line**: one step off the ground, for code and for the rules between entries.
- **Ink** and **second ink**: a violet close to black for text, and a softer one for descriptions and labels.
- **Accent** and **mark**: the violet of links, of quotations and of full stops. **Unread** is a paler violet for the sentences still ahead, and **soft mark** the palest, for an underline at rest.
- **Reader**: the yellow of the yamabuki rose.
- **End**: a deep violet for the foot of every page. It is darker than the page by day and a step lighter than it at night, so it always reads as ground and never as a light left on.

**The Reader Rule.** Yellow is only ever the reader: the page they are on, the sentence they are at, the place they stopped, the full stop that wandered off from a page that is not there. It is one small dot, and never a line, a surface, a heading or a warning.

**The Form Before Hue Rule.** No state is told by colour alone. The reader's dot always wears a ring; read and unread differ in lightness as much as in tone; a setting that is on is underlined.

**The Contrast Rule.** Body text and code keep 7:1 or better in both themes, other text 4.5:1, and marks that carry meaning 3:1. Code comments are text.

Code is the one place with other hues: violet for keywords, green for strings, plum for values, blue for types. They are deep by day and pale by night, and they stay inside code.

## Typography

Three families, self-hosted and cut down to the characters the site uses.

- **Literata**, in two cuts. The display cut, weight 300 at its largest optical size, sets titles, sections and quotations. The text cut, 400 to 600 and italic, sets everything that is read, the opening line of the home page included, and at 600 the parts of a section, which have to be found by someone skimming.
- **Hanken Grotesk** for what the site says about the writing: navigation, the author and the date, section names, buttons.
- **JetBrains Mono** for code, without ligatures.

Local fallbacks stand in until the faces arrive: the serif and sans of a computer or an iPhone, and the serif of an Android phone, adjusted to the same widths and heights, so the page does not move.

**The Full Stop Rule.** The title of a page ends in a full stop in the mark's violet. A title that leads somewhere has none until it is pointed at: then it takes the accent and its full stop, as it will stand on the page it leads to. Nothing is underlined at that size.

**The Same Lines Rule.** A title breaks where its sense does: at its colon first, then into even lines. It is always 15.6em wide, and the largest size is the one at which that fills the column, so a title breaks into the same lines on the home page, on the post and at the foot of another post, and can travel between them. A phone breaks each part again.

**The Measure Rule.** Text runs no wider than 42rem, about 70 characters.

A title that begins with a straight stem is set 0.055em to the left, so that the stem stands on the line.

Labels are set in sentence case. There are no capitals for emphasis and no small label above a heading.

## Layout

A page is up to 88rem wide with a gutter of 5vw. From 1700px on, the size of everything grows with the window, all together, by an eighth at most, so that a very wide one is not mostly margin.

**The Two Lines Rule.** Every page hangs from the same two lines. At the page edge is a margin for what is said about the writing: the monogram, the date, the names of sections, the year. A gap away is the line all writing hangs from: titles, text, listings, the next post. They hold at 64rem and wider; a narrower window has one line, and what was in the margin stands above what it belongs to. Everything is set from the left.

- **Home**: one sentence saying who writes here and about what, and a link to all posts; the newest post with its title, its opening and its score at poster size, one row to a section, the names in the margin; then every other post with its score as a passage. On a phone the newest post is a passage too, only larger, so that the next post is near.
- **Post**: the author and the date in the margin beside the title, then the contents beside the text, where they stay in sight. In a narrow window the score is one line under the title that stays at the top and opens the contents.
- **Index**: posts year by year, with the year in the margin and each score as one line, so lengths can be compared at a glance. A whole entry is the link.
- **End**: every page closes in the last full stop, grown into the ground the next post stands on, with the posts on either side in it. However large a reader sets the letters, it reaches the corners of all that stands on it.

There are three breakpoints: 46rem (the poster, and a listing with corners and a larger size), 64rem (the margin) and 80rem (the two posts at the end of a page side by side, their scores on one line). A listing always runs to the edge of the page, further than the text. A window under 30rem high, a phone on its side, has a smaller title, so that its first screen has text on it. A phone enlarged twice over has smaller headings, each still larger than those below it.

Space marks what belongs together. Sections of a post are set apart by about four times the space between its paragraphs. A rule is drawn only between entries in a list.

## Elevation & Depth

The site is flat. There are no shadows, and nothing is lifted off the ground. What must be read above the page (a sentence said by a dot, a short note) is a solid shape in the ground of the end or the ink. The contents on a phone cover the page and dim what is under them.

## Shapes

The circle is the one shape with meaning. A question is an open ring, a listing is a bar as long as its lines, and a picture is a true square with soft corners. Containers have gentle corners (code 0.5rem, pictures 0.375rem, a spoken sentence 0.875rem), and a short note that floats over the page is a pill.

## Components

### The score

One mark for each sentence, in reading order, sized by its number of words, in rows that are the sections. `layouts/partials/score/read.html` reads it out of the post at build time, and `assets/js/site.js` finds the same sentences in the page by the same rule. It is set like type: everything is in ems, so its font size is its size.

- **Poster**: the newest post on the home page, with section names in the margin.
- **Passage**: other posts on the home page, wrapped like a paragraph.
- **Thread**: one small line in an index or at the end of a page. In a list every thread is set in one size, the one at which the longest post still fits on a line from 64rem on, so a longer post has a longer line.
- **Contents**: beside a post, section by section, at up to 0.8125rem, less in a low window. The longest row sets the size so that the drawing fills its margin, and may run out into the gap.
- **Strip**: on one line across a phone. A short piece stops short; its dots are never larger than 0.625rem.

At poster and passage size the violet is laid on like ink, thinner for a short sentence and full for a long one. Beside a text the score starts pale and fills as it is read, and a listing fills along its length. The reader's dot is larger than some of those around it, so they move aside, each a little less than the one before, and it never cuts into one or presses two together; near the start of a row they move to the right, for the row begins on a line, and the reader's ring stands on that line as well. The strip keeps room for it in its length instead. On a phone on its side the strip is one low row, the name at the left and the line at the right. On a listing it goes from one end to the other as the reader does, in the strip as well, and stops only where it leaves nothing of an end, or enough of it to be seen as a bar. A listing too short for that grows to 30px while they are on it, and a picture is replaced by it; in the index and on the home page, where the dot only marks a place, a short listing is replaced by it, as a sentence is.

A dot is a circle of its exact size cut out of a larger box, so it is round at any size, in any browser and on any screen, and its row keeps one centre line. It is never smaller than 3px across, except in the strip. Where a row wraps, the first two marks of a section are held together and so are the last two: no dot is left alone, in any browser.

Point at a dot, or touch it, and it swells, wears a ring, its neighbours make room while the row still begins on its line, and it says its sentence. Press it (on a touch screen, press "Read from here") and the post opens at that sentence, which is lit for a moment. With a keyboard, the left and right arrows walk the sentences from a section's name or a post's title, each one is read out, and Enter goes to it. The words stand on the deep violet a page ends in, darker than the dots, so that they lie before the score and are never taken for a part of it. On that ground itself they are light. A thin edge in the colour of the ground cuts them clear of the dots they lie over. They are as wide as their longest line, never pass the edge the dots stand on or the end of the page, and open on the side the pointer came from, so they are never in its way. In a list, by the last row of a score and with the keyboard they open below, clear of the title and of the other rows. Low in the window they lie flat there, in longer lines, and for the arrow keys the page moves up to make room. Beside a post they keep to the margin. They stay for as long as a pointer is on them or on their dot. In a list and at the end of a page the dots are too small for a finger, and there the whole entry is the link; a mouse or the arrow keys pick them as they do anywhere, and they swell less, to about 11px, because the lines are close. A finger picks a dot by a tap or by sliding along a row, never while it scrolls the page, and one that comes down beside the words, or on the same dot again, puts them away, and does nothing else. A dot is as good as a link: the middle button, or Cmd or Ctrl, opens its sentence in a new tab. One line by the score, set as a label, says what the marks are ("Every dot is a sentence, every ring a question, every bar a piece of code, every square a picture"), and names only those there are, and it breaks into lines only between one and the next. It also asks for one to be picked, and beside a post it says who the yellow one is. It turns into the keys to use when a keyboard gets there. The dots and their key are hidden from screen readers, and whatever a dot does a link in words does too.

### Navigation

The monogram at the left; Writing, About and the theme switch at the right. The reader's dot sits under the current page and travels when it changes. On a post and on About the reader is in the text, so the yellow dot is there and the header has a violet one. The theme switch is a full stop that grows from the button until it is the page. A choice is remembered; choosing what the system already asks for forgets it. Where the visitor's own high-contrast colours are in use there is no switch, and the reader's dot stays yellow.

### Contents

Section names, each a link, with its row of the score. In the margin they stay in sight, with the theme switch under them; on a phone they open under the strip, where it stands, and scroll there when they are longer than the room below. On a phone on its side they stand in two columns. Only where there is hardly any room does the strip go to the top of the window first, and it comes back if nothing was chosen. A whole row is the link, and the same press closes them; so do a press on the dimmed page and a step back with the keyboard, which do nothing else. They open at the section being read and end in the theme switch, for whoever is far from the top; in the margin it appears once the one in the header is out of sight. Without the script the contents are part of the page. The current section is set in ink. Past the opening of a post the strip names the section and, at its right, how many minutes are left. With the keyboard, what comes after the strip and the contents is what stands under them. In a low window the rows in the margin stand closer, and in a lower one still the theme switch takes the place of the line about the dots.

**The One Line Rule.** The reader is where their eye is: a third of the way down the window. That one line decides the dot, the section named and the place remembered, so they never disagree. Between two sections the reader is still in the first.

A heading in the text is a link to itself. Reached for, it says "Copy link", words that can be pressed as well, and pressing it does, puts the same link in the address, and moves nothing. A finger may land on one by chance, so the first tap only says that a second will copy the link; the contents say so too. The address keeps the place someone went to for as long as they are there; once they have read on, what they share is the post.

### Code

On the fill, with the language at the left of its first line and, at the right, "Copy" and, only where a line runs out of sight, "Wrap lines" or "Unwrap lines": a button names what it will do. A phone wraps to begin with. The code, not its box, stands on the line the text hangs from. Code within a sentence stays in one piece where there is room for it. The choice is remembered. A wrapped line goes on further in than the code it opens, and keeps its closing brace with the word before, so that it is not read as a new line. Wrapping changes every listing on the page, and the button that was pressed stays under the finger. Where a line goes on out of sight it fades at the edge, until its end is reached; where every line fits, nothing fades. Beside the margin the line with the buttons stays in sight for as long as the listing does, and the code goes under it whole. On a phone a listing runs from edge to edge.

### Quotation

Someone else's words, in the display cut and the accent, under one large opening mark, with no bar or box. The name under them is a label.

### The way back

A reader who left a post half read finds their yellow dot on every score of it, and one link in words, "Continue from" and the name of the section: under the date on the home page, in the list of posts and at the top of the post itself. Its line is kept free from the first paint, so nothing moves when it arrives and nothing ever covers the text.

**The Where They Read Rule.** The place kept is the last one where the reader stayed for a second and a half, not where the page stood as they left: whoever scrolls up to the menu or down to the foot has not read what went by. A post is done with only when someone has read their way to its end. It is found again by its words, and failing them by its section, so it still holds when the post has been edited since. In a listing the line of code is kept too. A phone turned on its side keeps the first line in sight, and turned back it stands where it stood.

### The end

The last full stop rises as the page runs out and grows until it is the ground, and its words come as soon as it is wide enough to hold them, with the last line still in the middle of the window. In it, under "Read next", are the newer and the older post, or, at either end of the list, the next two in the one direction there is, each with its title, its date and reading time, its description and its score, in the order they have in the lists, then the monogram, which leads home, the year, and four links: all posts, two profiles and the feed.

### Things to find

The monogram's full stop can be picked up and thrown: with a pointer from the header, on a touch screen with a flick upwards from the foot of the page. A pull down there scrolls, as it does anywhere. Typing "zen" sends everything but the writing away and leaves one full stop in the corner, which brings it all back. Neither is announced on the page.

### Share pictures

Each page has a 1200 by 630 picture for link previews: the monogram, the title and the score, as large as the room the title leaves and with its paragraphs set apart as on the page, drawn by Hugo from the parts in `assets/social/`. The home page and the lists share one, with the opening line of the site and a row for each of the newest posts, running off the edge.

### Motion

| What | How | Why |
|---|---|---|
| A dot under a hand | a small one swells to about 16px, a large one by a few, neighbours move aside, 0.35s. Its words come once a mouse has stayed on it for 80ms, and at once along the same row | says which sentence is being asked, and nothing to a hand that is only passing |
| Between pages | the old text leaves in 0.12s, the title pressed, or the page's own on the way home, and the score travel to their new places in 0.3s, at a pace the eye can follow, and the new text arrives once they are there. The header holds still, and what was pressed stays whole until it moves | shows where the thing pressed went |
| Leaving from the end | the ground sinks clear of the title that rises out of it, then gathers into its full stop and lands with some speed left, 0.35s, and the text comes after it; where no title goes along it takes 0.28s. Going back to the foot, the full stop of the title sinks and grows into the ground again, 0.32s, and from one foot to another the ground only moves its edge | the end of one piece is the start of the next |
| Theme | a circle grows from the switch until it has covered the window, 0.42s; pressed again, it turns back where it is | shows what changed, and from where |
| Title's full stop | falls to the line and settles, once, 0.7s; one that pointing at the title called up comes along with it instead | the page has arrived |
| Home score | written dot by dot, once, in about a second: section by section where they have rows of their own, and in one run where they do not | says it is read like a line |
| A sentence gone to | lit for 4s, then goes out over 0.8s | says which one it is |
| End | grows with the scroll | says the text has ended |
| Score beside a text | one dot fills at a time | says how far along the reader is |
| Page not found | the full stop rolls off its title, once, 1.9s | says what happened |

**The In Sight Rule.** Between pages only what is on the screen travels, one title goes with the reader. On the way into a post it is broken into the lines it will have there before it sets off. On the way back to a list it goes whole and word by word, its lines folding into one another so that no word crosses another; where a line would have to be taken apart it stays behind and changes with the text. Nothing passes over text that can be read. The hand comes first: a press made while things move ends the motion and does what it asked, and so does a scroll, though not the pixel or two that a finger at rest on a trackpad sends. A jump within a post gives way to a scroll too. The second half of a double press does nothing. What was pressed looks pressed until the next page is there: on a slow line a title takes its colour and its full stop, and the words by a dot stay open and grow lighter.

Eased state changes use `cubic-bezier(0.16, 1, 0.3, 1)`. Under `prefers-reduced-motion` all of it is still, and every page is complete without it.

## Do's and Don'ts

- **Do** make a new mark stand for something true in the text, or leave it out.
- **Do** keep every target at least 2.75rem high.
- **Do** measure contrast in both themes when a colour changes.
- **Do** give each new kind of page its own template, with the same end as the others.
- **Don't** put content on cards, sheets or panels, or add a shadow.
- **Don't** use yellow for anything but the reader.
- **Don't** animate the text, or anything beside it that is not the score.
- **Don't** draw the score by hand or add a field for it to a post: it is read from the words.
- **Don't** introduce tags, search, reading streaks, counters or a call to subscribe. A few posts a year do not need them.
