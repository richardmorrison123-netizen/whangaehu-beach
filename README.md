# Whangaehu Beach

A phone app showing the best time to surf, fish, swim, dive and camp at Whangaehu Beach, Central Hawke's Bay.

`index.html` is the whole app. It loads live forecasts when opened and falls back to the last one it has.

Scores are a guide, not a safety clearance. Not for navigation.

- Scoring limits: `LIMITS` at the top of `src/core.js`
- Rebuild: `node src/build.js <folder of downloaded forecasts and LINZ Napier tables>`
- Check: `node src/test.js`

Data: Open-Meteo and MET Norway (CC BY 4.0), tides from LINZ.
