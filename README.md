# Cutest Cat Photo Contest — a program that draws one cute cat

[![make.fun](https://make.fun/badge/u-mfnakmal-cutest-cat-photo-contest-a8f65d39.svg)](https://make.fun/c/u-mfnakmal-cutest-cat-photo-contest-a8f65d39)
[![rank](https://make.fun/badge/u-mfnakmal-cutest-cat-photo-contest-a8f65d39/alfian-triadi/cutest-cat-photo-contest/rank.svg)](https://make.fun/c/u-mfnakmal-cutest-cat-photo-contest-a8f65d39)
[![reward](https://make.fun/badge/u-mfnakmal-cutest-cat-photo-contest-a8f65d39/alfian-triadi/cutest-cat-photo-contest/reward.svg)](https://make.fun/c/u-mfnakmal-cutest-cat-photo-contest-a8f65d39)

Entry for the [Cutest Cat Photo Contest](https://make.fun/c/u-mfnakmal-cutest-cat-photo-contest-a8f65d39)
on [make.fun](https://make.fun).

## What it does

`main.ts` draws one cute cat picture, entirely in code — no photo, no
copied artwork. A ginger kitten with big sparkling green eyes, pink nose,
blush cheeks and whiskers sits in warm morning light next to a ball of red
yarn, with little hearts floating around. Every pixel is computed by the
program: shapes, a hand-rolled gradient, and its own dependency-free PNG
encoder (raw RGB scanlines, zlib deflate, CRC32).

## Run it

Requires Node 22.18+ (the grader runs Node 22.23.4):

```sh
node main.ts
```

It writes one image to `/output/entry.png` (1024×1024 PNG, well under the
1 MiB cap). Set `OUTPUT_PATH` to write somewhere else for a local test:

```sh
OUTPUT_PATH=./entry.png node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
