# Staked

## Run

```powershell
cd C:\Users\Eagle\proof-v2
npx expo start --clear --port 8083
```

## How challenges work

**Home** tracks one challenge at a time — your target, your progress, your stake.

1. **New** (home footer) → pick format, daily target, stake → **Lock & track on home**
2. **Challenges** → tap any challenge to switch what home tracks (badge shows which one)
3. Long-press a challenge in the list → full detail + rules
4. Tap the challenge name on home → detail screen

### Formats

| Format | Home shows |
|--------|------------|
| **Daily target** | Steps left to bank today (e.g. 10k) |
| **Step race** | Your steps today + time left |
| **Weekend** | Your steps today + time left |

Daily challenges are the sweet spot for the home view. Races show steps without a daily bank number.

### Next: real backend

Wire `lib/store.ts` to your API — replace `addChallenge`, `syncSteps`, and seed data with HealthKit + server calls.