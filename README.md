# Drive to Satisfy

A browser based learning game that maps 3-SAT assignments to binary highway choices and clauses to checkpoints. Enter a supported 3-CNF formula to generate and play a corresponding level.

## Run locally

Requires Node.js 18 or newer.

You can also open `index.html` directly from the folder. The browser entry point uses ordinary script and stylesheet links so it works from a `file://` URL without module-import restrictions.

```sh
npm install
npm run dev
```

Open the local URL Vite prints. To build for static hosting, run `npm run build`; deploy the generated `dist/` directory to any static host that supports SPA asset paths. Preview a production build with `npm run preview`.

## Modes

- **Free drive:** Steer left at each intersection to collect that variable's FALSE key; steer right for its TRUE key. The car cruises forward and locks one key per intersection. Gates show the key colors that satisfy their clauses and stop the car at the first failed gate.
- **Certificate:** A candidate assignment is followed automatically through the corresponding branches and checked one clause at a time. The post-run NP view inspects the actual run.
- **Formula builder:** Enter an AND of OR clauses with up to three signed literals each, generate the matching intersections and gates, then play it. The post-run NP-hardness workshop explains the reduction for that generated formula.
- **Search space:** Adjust variable count and inspect the compressed branching tree, exact `2^n` count, and illustrative growth curves.

In free drive, use the left/right arrow keys or A/D to steer. Press Space or Escape to pause/resume; use Restart to reset the run. Key colors, gate icons, and logic are defined in `src/logic-core.js`. The post-run explanation shows the exact formula, key mapping, collected assignment, and literal evaluations.

## Logic and customization

`verifyCertificate` returns the overall result, every clause result, literal evaluations, and the first failed clause. `parseFormula` accepts parentheses, AND, OR, and NOT/! in a conjunction of clauses. Every clause must contain one to three literals; wider clauses are rejected with an explanation. There is no implicit Tseitin conversion: unsupported general SAT formulas must first be converted to 3-CNF. The editor currently limits generated levels to 30 variables and 50 clauses for a playable layout. `generateLevel` derives the intersections and gates from one structured formula object; gate evaluation uses that same formula.

## Tests

```sh
npm install
npm test
```

## Known limitations

- The highway is a stylized 2D canvas perspective scene rather than a 3D engine; steering, branch locking, checkpoints, and route evaluation are functional.
- The roadway is a stylized 2D Canvas perspective, not a true 3D engine, and does not simulate collision physics. The generated level is a decision-problem encoding rather than a physics simulation.
- The exponential tree compresses beyond seven displayed levels, while the exact count is computed with arbitrary precision integers.
- Polynomial comparison values are illustrative operation counts, not measured runtimes.

## Accessibility

The route choices have text labels and keyboard controls, plus a reduced-motion preference in Settings. Success and failure use icons and text as well as color. Sound is not required.
