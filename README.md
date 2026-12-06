# Monday 7 December 2026 — The World in One Page

[![Competition](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)
[![Rank](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/gokonk-7/news-image-7dec-20261207/rank.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)
[![Reward](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202/gokonk-7/news-image-7dec-20261207/reward.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)

Entry for the make.fun competition
[Today's News in One Image: sum up Monday 7 December 2026 in a single page](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-55c7c202)
($4 prize pool, 10 places paid, #1 $1.20).

## The image

A newspaper-style front page, drawn entirely in code by `main.ts`
(Node 22 standard library only — no network, no clock, no randomness),
that sums up Monday 7 December 2026 in one 1024x1024 picture:

- **Masthead:** "THE MONDAY EDITION" — "MONDAY 7 DECEMBER 2026".
- **Lead story — Midnight in Jerusalem:** opposition leader Gadi Eisenkot
  has until midnight Sunday 6 December to tell President Herzog he can
  form a government ousting PM Benjamin Netanyahu, or ask for a 14-day
  extension. Neither bloc won the 61 Knesset seats needed after the
  27 October election; Netanyahu holds 53. The illustration shows the
  Knesset at midnight, clock at twelve. Sources: AP, CNN, Fox News,
  6 Dec 2026.
- **Gaza:** Israel says it killed Hamas military wing chief Nafiz Sabih
  in a pre-dawn Gaza City airstrike on Sunday 6 Dec; 6 killed, 8 wounded
  per al-Shifa Hospital. Source: AP, 6 Dec 2026.
- **Strait of Hormuz (background, 4-5 Dec):** at least four tankers hit
  by unknown projectiles off the UAE coast since Friday; a US F-16 went
  down nearby and its pilot was rescued. Sources: UKMTO, AP, CENTCOM,
  5-6 Dec 2026.
- **Doha Forum:** UK spy chief Blaise Metreweli says more than 600,000
  Russian troops have been killed in Ukraine since the 2022 invasion.
  Source: Doha Forum, 5 Dec 2026.
- **Fujian, China (background, 4 Dec):** a truck caught fire in the
  Jikeng tunnel, killing 26 people. Source: Chinese state media, 5 Dec 2026.
- **Balochistan (background, 6 Dec):** militants attacked the Reko Diq
  gold and copper mine; 5+ killed, including foreign nationals, hostages
  taken. Source: AP, 6 Dec 2026.
- **Markets:** Bitcoin near $53,000 after a 10% slide on 3 Dec; the Fed
  meets Tue-Wed 8-9 Dec, with CME FedWatch at ~91% odds of a 25bp hike.
  Sources: CME FedWatch, The Coin Graph, 2-3 Dec 2026.
- **Week Ahead rail:** the Fed decision Wed 9 Dec, India's repo rate
  raised 50bp to 6% (RBI, 5 Dec), and the WMO warning of a record
  2026/27 El Nino peaking Dec-Jan (+3.6C Pacific anomalies).
- **Sport and also:** Chelsea beat Liverpool 3-0; Canada won the
  CONCACAF women's championship 3-1 over Jamaica; Gukesh drew game 8
  at the World Chess Championship; ex-Army Maj. Nidal Hasan was executed
  by firing squad — the first US military execution since 1961
  (background, 5 Dec).

Every story is drawn with its own pictogram and a short factual label, and
each card names its source and date on the page. Older stories are clearly
labelled BACKGROUND.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/entry.png` (1024x1024 PNG, under 1 MiB). Running it twice
produces byte-identical output.

## How it works

`main.ts` builds the picture pixel by pixel in a plain RGB buffer: a
hand-written 5x7 bitmap font, simple geometric pictograms (Knesset dome and
midnight clock, explosion, tanker and jet, podium, tunnel fire, mountain
and pickaxes, coin and chart arrow), and a minimal PNG encoder on top of
Node's `zlib`. No assets are read at runtime and nothing is random, so the
output is fully deterministic.

## License

MIT — see [LICENSE](LICENSE).

---

Built for make.fun — https://make.fun/?ref=sqj6a0rx
