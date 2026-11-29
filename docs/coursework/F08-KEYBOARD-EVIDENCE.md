# F-08 keyboard verification addendum

[Issue #55](https://github.com/iceswift/saan_webapp/issues/55) · F08-AC-03 / D2-F08-03

An AI-assisted Playwright browser retest used the existing Webpack production build of `a9d4cbd86a7444264740152adc2df0153ed81b64`, a fresh isolated SQLite fixture and Chrome at 325 × 780 CSS px. The fixture provided one verified pinned shop in Bangkok and one verified unpinned shop in Nonthaburi.

| Keyboard step | Observed in light/dark × normal/large text |
| --- | --- |
| Tab to Filters | Four of four. The trigger matched `:focus-visible` and showed a 3 px ring after the transition. Its height was 48 px at normal text and 57 px at large text. |
| Enter, Tab to Nonthaburi, Space, Escape | Four of four. The filter chip showed a 2 px solid outline. Its height was 44 px at normal text and 52.25 px at large text. Space set the pressed state. Escape closed the sheet and returned focus to Filters. |
| Tab to the unpinned shop, then Enter | Four of four. Filtering retained the unpinned Nonthaburi shop and excluded the pinned Bangkok shop. The shop row showed a 2 px outline. Enter selected the shop and moved focus to the detail heading. |
| Check page width | Eight of eight views across `/shops` and `/browse`. Both inner width and scroll width were 325 px. |

The detail heading suppresses its outline after programmatic focus. The trigger uses a focus ring. On the baseline build, the chip's CSS outline existed but a narrow horizontal row clipped the label and ring at 325 px. [Baseline measurements](evidence/sprint-3-review/f08-baseline-keyboard.json) · [Baseline screenshot](evidence/sprint-3-review/f08-baseline-cropped-focus-325.png)

The Sprint 3 review build at `482f40a07458b342ff0bfb8b8683a8be82ee0b68` scrolls the chip row to reveal the complete keyboard target. In the repeated Chrome check, the full chip and outline fit in four of four theme/text settings. Keyboard filtering, the unpinned shop fallback and all eight width checks passed again. The branch also moves shop metadata below the cover edge and reserves space for the test banner on narrow maps. Device and deployed-revision checks remain scheduled for UAT. [Review build measurements](evidence/sprint-3-review/f08-keyboard.json) · [Review build screenshot](evidence/sprint-3-review/f08-focused-filter-325.png)
