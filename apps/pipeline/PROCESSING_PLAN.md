# Match Data Processing Plan

## Goal

Transform raw Riot Match API data into aggregated player statistics organized by overall performance, per-champion, and per-role breakdowns for comparison and improvement recommendations.

## Processing Architecture

### Data Flow

```
Fetch Matches (by puuid)
  ↓
Filter Invalid Games (remakes, early FF, non-ranked)
  ↓
For Each Match:
  - Extract participant stats
  - Add to overall_stats running totals
  - Add to champion_stats[championId] running totals
  - Add to role_stats[role] running totals
  - Increment game counters
  ↓
Calculate Final Metrics (divide totals by game counts)
  ↓
Store Aggregated Result in Database
```

## Database Schema

### Player Stats Table

```typescript
interface PlayerStats {
    puuid: string;
    lastUpdated: number; // timestamp

    overall: AggregatedStats;

    byChampion: {
        [championId: number]: AggregatedStats;
    };

    byRole: {
        [role: string]: AggregatedStats; // 'TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT'
    };
}
```

## Match Filtering Rules

**Exclude matches where:**

- `gameDuration < 600` (under 10 minutes - remakes)
- `gameEndedInEarlySurrender === true` (data quality issues)
- `queueId` not in `[420, 440]` (only ranked solo/duo and flex)
- `gameMode !== "CLASSIC"` (exclude ARAM, arena, etc.)

## Role Normalization

```typescript
function normalizeRole(participant: ParticipantDto): Role {
    const position = participant.individualPosition || participant.teamPosition;

    const roleMap = {
        TOP: "TOP",
        JUNGLE: "JUNGLE",
        MIDDLE: "MID",
        BOTTOM: "ADC",
        UTILITY: "SUPPORT",
    };

    return roleMap[position] || "UNKNOWN";
}
```

## Aggregation Logic

### Step 1: Initialize Accumulators

```typescript
const overall = initializeAggregatedStats();
const championStats: Map<number, AggregatedStats> = new Map();
const roleStats: Map<Role, AggregatedStats> = new Map();
```

### Step 2: Process Each Match

```typescript
for (const match of matches) {
    if (!shouldIncludeMatch(match)) continue;

    const participant = getPlayerParticipant(match, puuid);
    const role = normalizeRole(participant);
    const championId = participant.championId;

    // Update overall
    addMatchToStats(overall, participant);

    // Update champion-specific
    if (!championStats.has(championId)) {
        championStats.set(championId, initializeAggregatedStats());
    }
    addMatchToStats(championStats.get(championId), participant);

    // Update role-specific
    if (!roleStats.has(role)) {
        roleStats.set(role, initializeAggregatedStats());
    }
    addMatchToStats(roleStats.get(role), participant);
}
```

### Step 3: Add Match Data to Stats

**Dynamic Field Aggregation:**
The implementation loops through all ParticipantDto fields and automatically aggregates them:

```typescript
function addParticipantToStats(aggregated: any, participant: ParticipantDto): void {
    aggregated._gamesPlayed++;

    // Loop through all keys in participant
    for (const key in participant) {
        // Skip ignored fields (IDs, names, items, perks, etc.)
        if (IGNORED_FIELDS.has(key)) continue;

        const value = participant[key];
        if (value == null) continue;

        // Handle numbers - sum them
        if (typeof value === "number") {
            if (!aggregated[key]) aggregated[key] = 0;
            aggregated[key] += value;
        }
        // Handle special boolean fields - count occurrences
        else if (typeof value === "boolean" && BOOLEAN_COUNT_FIELDS.has(key)) {
            if (!aggregated[key]) aggregated[key] = 0;
            if (value) aggregated[key]++;
        }
        // Handle challenges object specifically
        else if (key === "challenges" && typeof value === "object") {
            if (!aggregated.challenges) aggregated.challenges = {};
            for (const challengeKey in value) {
                const challengeValue = value[challengeKey];
                if (typeof challengeValue === "number") {
                    if (!aggregated.challenges[challengeKey]) {
                        aggregated.challenges[challengeKey] = 0;
                    }
                    aggregated.challenges[challengeKey] += challengeValue;
                }
            }
        }
    }
}
```

**Ignored Fields:**
- Identity fields: `puuid`, `summonerId`, `summonerName`, `summonerLevel`, `riotIdGameName`, `riotIdTagline`, `participantId`
- Match context: `teamId`, `profileIcon`, `individualPosition`, `teamPosition`, `lane`, `role`
- Champion info: `championId`, `championName`, `championTransform`, `champLevel`
- Build data: `item0-6`, `summoner1Id`, `summoner2Id`, `perks`
- Game state: `win`, `gameEndedInEarlySurrender`, `gameEndedInSurrender`, `teamEarlySurrendered`
- Mode-specific: `placement`, `playerAugment1-6`, `playerSubteamId`, `subteamPlacement`, `missions`, `PlayerScore0-11`
- Other: `eligibleForProgression`

**Counted Boolean Fields:**
- `firstBloodKill`
- `firstBloodAssist`
- `firstTowerKill`
- `firstTowerAssist`

**Challenges:**
All numeric fields in the `ChallengesDto` object are aggregated. Array fields (e.g., `legendaryItemUsed`) are ignored.

### Step 4: Store Result

```typescript
const playerStats: PlayerStats = {
    puuid,
    lastUpdated: Date.now(),
    overall: overall,
    byChampion: Object.fromEntries(championStats),
    byRole: Object.fromEntries(roleStats),
};

// Insert into database
await db.upsert("playerStats", playerStats);
```

## Implementation

### Files
- **Schema**: `packages/database/convex/schema.ts` - playerStats table definition
- **Query**: `packages/database/convex/queries.ts` - `getMatchesByPuuid` to fetch player matches
- **Mutation**: `packages/database/convex/mutations.ts` - `processPlayerMatches` to aggregate stats
- **Action**: `packages/database/convex/actions.ts` - `aggregatePlayerStats` to trigger processing

### Usage

To aggregate stats for a player:

```typescript
// From an action or external script
await ctx.runAction(api.actions.aggregatePlayerStats, {
    puuid: "player-puuid-here"
});
```

This will:
1. Fetch all matches for the player from the database
2. Filter out invalid matches (remakes, ARAM, etc.)
3. Aggregate all numeric stats from ParticipantDto
4. Store in `playerStats` table with `overall`, `byChampion`, `byRole` breakdowns

### Query Aggregated Stats

```typescript
// Get player's aggregated stats
const stats = await ctx.db
    .query("playerStats")
    .withIndex("by_puuid", (q) => q.eq("puuid", puuid))
    .first();

// Access overall stats
const overall = stats.overall;
console.log(`Games played: ${overall._gamesPlayed}`);
console.log(`Total kills: ${overall.kills}`);

// Access champion-specific stats
const jinxStats = stats.byChampion[222]; // Jinx championId
console.log(`Jinx games: ${jinxStats._gamesPlayed}`);

// Access role-specific stats
const adcStats = stats.byRole.ADC;
console.log(`ADC games: ${adcStats._gamesPlayed}`);
```

## Implementation Notes

- **No incremental updates**: Always re-process all matches from scratch
- **No off-role tracking**: Champion stats include all games on that champion regardless of role
- **Bulk processing**: Designed for batch processing, not real-time updates
- **Simple storage**: Single document/row per player with nested stats objects
- **Dynamic aggregation**: Uses field looping to automatically sum all numeric ParticipantDto fields
- **Games counter**: Each aggregated stat object includes `_gamesPlayed` to track sample size
