# Metro motion

The Field Panorama theme is flat by design: square tiles, sharp edges, and a single pink accent over a dark
canvas. That restraint reads as static, because nothing acknowledges a hover, a tap, a navigation, or a result
that just arrived. The fix is not decoration. It is a small, consistent motion layer that makes cause and effect
visible without slowing the workspace down.

## Principles

- **Three tempos.** Interaction feedback is 120 ms; content arriving is 200 ms; a page title is 320 ms. No
  transition runs longer.
- **Decelerate, never bounce.** Metro motion settles quickly. The curves are `cubic-bezier(.1,.9,.2,1)` for
  interaction and `cubic-bezier(.16,1,.3,1)` for entrances. No springs, no overshoot.
- **Animate only cheap properties.** Entrances use `opacity` and a short `translate`; hover and focus use colour,
  border, and a small `translate`. No width, height, top, or left animation, so the browser never re-lays-out
  the page for a transition.
- **Motion follows the user.** Entrances happen when a view renders or a result arrives. The only ambient motion
  is the storage dot's slow pulse; it is a status cue, not an ornament.
- **One moving selection.** The sidebar and the Home pivots each use a single absolutely positioned indicator,
  measured to the active tab. The indicator moves; the tab items themselves do not jump.
- **Page changes are a real transition.** Navigation uses the View Transitions API when the browser supports it,
  so the outgoing and incoming views cross-fade and slide together instead of the old view vanishing.
- **Reduced motion wins.** One final media query removes every animation and collapses transitions to a
  hundredth of a millisecond when `prefers-reduced-motion: reduce` is set. It also cancels the hover lift, the
  button press, and the page transition, and pins an open dialog to its final visible state.

## What moves

| Surface | Trigger | Motion |
| --- | --- | --- |
| View content | Navigation or a new render | View Transition cross-fade/slide; fallback fades in and rises 10 px, staggered 35 ms |
| Page title | Navigation | Fades and rises 8 px |
| Sidebar nav | Selection change | One shared tile glides to the next item, with the accent edge on its left on desktop and its bottom on mobile |
| Home pivots | Selection change | One shared underline glides between Find villages and Start with a name |
| Buttons | Hover, press | Colour transition; press drops 1 px and scales to 98.5% |
| Tiles (stats, portal cards) | Pointer hover | Lift 3 px, border warms, surface lightens |
| Fields | Focus | Accent border and a 3 px inset accent bar |
| Tables | Render, hover | First eight rows slide in; rows highlight under the pointer |
| Details, results, status | Open or populate | Short fade/slide; the status bar adds an indeterminate sweep while a task runs |
| Dialogs | Open | Content fades and scales from 98%; backdrop fades |
| State map paths | Pointer hover | Fill, stroke, and stroke width transition |

The sidebar indicator is a 340 ms tile transition; the Home pivot indicator is a 340 ms underline. Navigation is
a 300 ms View Transition of `#view`; the rest of the frame (sidebar, header, status) updates immediately, so the
page feels responsive while the work area moves.

## Flow

```mermaid
flowchart LR
  A[Navigate] --> B{View Transitions and motion allowed?}
  B -->|yes| C[Snapshot #view, render, cross-fade and slide]
  B -->|reduced motion, tour, or unsupported| D[render and run view-in fallback]
  A --> E[#heading text changes]
  E --> F[.title-enter runs title-in]
  T[Tab click] --> U[aria-current or aria-pressed changes]
  U --> V[tab-glide measures the active tab]
  V --> W[transform, width and height transition]
  G[Pointer or keyboard] --> H[:hover / :focus-visible / :active]
  H --> I[CSS transitions on colour, border, transform]
  R[prefers-reduced-motion: reduce] -.-> C
  R -.-> D
  R -.-> F
  R -.-> W
  R -.-> I
```

The JavaScript measures tab positions and decides whether a page transition is allowed. Every visual transition
is declared in `dist/field-panorama.css`, so there is no animation loop, no per-frame work, and no dependency on a
new library.

## Verification

`tests/motion.test.mjs` guards the contract: the tempo tokens exist, every animation name resolves to a
`@keyframes` rule, the reduced-motion override is present, the tab glide is mounted by both nav groups, and
`app.mjs` still marks the view and title for entrance. `docs/TEST-PLAN.md` maps the checks to MT-01 through
MT-06.
