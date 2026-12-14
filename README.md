# Word Frequency Sprint

[![Competition](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![Rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/wasu-tenan/word-frequency-sprint-dec14/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![Reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/wasu-tenan/word-frequency-sprint-dec14/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

A Node.js entry for the [make.fun](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
"Fastest Top-10 Word Frequency Sprint in Node" bounty.

`main.ts` reads the single `<id>.in` file from the input directory
(`MAKEFUN_INPUT_DIR`, falling back to `/input`), counts the lowercase
ASCII words in it, and writes the ten most frequent words to
`<id>.out` in the output directory (`MAKEFUN_OUTPUT_DIR`, falling back
to `/output`), one `word count` pair per line, ordered by count
descending and then word ascending. Fewer than ten distinct words are
all written.

Run it with Node.js 22 or later:

```sh
node main.ts
```

Standard library only; no dependencies.
