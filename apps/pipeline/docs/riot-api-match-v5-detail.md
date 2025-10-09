# Riot API: Match V5 - Match Detail Documentation

## GET /lol/match/v5/matches/{matchId}

Get detailed match data by match ID.

### Endpoint
```
GET https://americas.api.riotgames.com/lol/match/v5/matches/{matchId}
```

### Important Notes
- **Regional Routing**: Same as match IDs endpoint - use regional endpoints
  - Americas: `americas.api.riotgames.com`
  - Asia: `asia.api.riotgames.com`
  - Europe: `europe.api.riotgames.com`
  - SEA: `sea.api.riotgames.com`

### Path Parameters
- `matchId` (string): The match ID (format: `{PLATFORM}_{MATCH_ID}`, e.g., "NA1_5085285014")

### Query Parameters
- `api_key` (string, required): Your Riot API key

### Request Headers
```json
{
  "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
  "Accept-Language": "en-US,en;q=0.7",
  "Accept-Charset": "application/x-www-form-urlencoded; charset=UTF-8",
  "Origin": "https://developer.riotgames.com"
}
```

### Response Structure

The response is a large JSON object (~3000+ lines) containing comprehensive match data.

#### Root Object
| Field | Type | Description |
|-------|------|-------------|
| `metadata` | Metadata | Match metadata including participants |
| `info` | Info | Detailed match information and player stats |

#### Metadata Object
| Field | Type | Description |
|-------|------|-------------|
| `dataVersion` | string | Data version |
| `matchId` | string | Match ID |
| `participants` | string[] | Array of participant PUUIDs (10 players) |

#### Info Object (Game-Level Data)
| Field | Type | Description |
|-------|------|-------------|
| `endOfGameResult` | string | Result status (e.g., "GameComplete") |
| `gameCreation` | number | Unix timestamp (ms) when game was created |
| `gameDuration` | number | Game duration in seconds |
| `gameEndTimestamp` | number | Unix timestamp (ms) when game ended |
| `gameId` | number | Numeric game ID |
| `gameMode` | string | Game mode (e.g., "ARAM", "CLASSIC") |
| `gameName` | string | Internal game name |
| `gameStartTimestamp` | number | Unix timestamp (ms) when game started |
| `gameType` | string | Game type (e.g., "MATCHED_GAME") |
| `gameVersion` | string | Game version (e.g., "14.15.607.22") |
| `mapId` | number | Map ID (11=Summoner's Rift, 12=ARAM) |
| `participants` | Participant[] | Array of 10 participant objects with detailed stats |

#### Participant Object (Player Stats)
This is a very large object with 100+ fields. Key fields include:

##### Identity & Basic Info
| Field | Type | Description |
|-------|------|-------------|
| `puuid` | string | Player UUID |
| `summonerId` | string | Summoner ID |
| `summonerName` | string | Summoner name |
| `riotIdGameName` | string | Riot ID game name |
| `riotIdTagline` | string | Riot ID tagline |
| `participantId` | number | Participant ID (1-10) |
| `teamId` | number | Team ID (100=Blue, 200=Red) |

##### Champion & Level
| Field | Type | Description |
|-------|------|-------------|
| `championId` | number | Champion ID |
| `championName` | string | Champion name |
| `champLevel` | number | Final champion level |
| `champExperience` | number | Total experience earned |

##### Combat Stats
| Field | Type | Description |
|-------|------|-------------|
| `kills` | number | Kills |
| `deaths` | number | Deaths |
| `assists` | number | Assists |
| `doubleKills` | number | Double kills |
| `tripleKills` | number | Triple kills |
| `quadraKills` | number | Quadra kills |
| `pentaKills` | number | Penta kills |
| `killingSprees` | number | Killing sprees |
| `largestKillingSpree` | number | Largest killing spree |
| `largestMultiKill` | number | Largest multi-kill |

##### Damage Stats
| Field | Type | Description |
|-------|------|-------------|
| `totalDamageDealt` | number | Total damage dealt |
| `totalDamageDealtToChampions` | number | Damage to champions |
| `physicalDamageDealt` | number | Physical damage dealt |
| `physicalDamageDealtToChampions` | number | Physical damage to champions |
| `magicDamageDealt` | number | Magic damage dealt |
| `magicDamageDealtToChampions` | number | Magic damage to champions |
| `trueDamageDealt` | number | True damage dealt |
| `trueDamageDealtToChampions` | number | True damage to champions |
| `totalDamageTaken` | number | Total damage taken |
| `physicalDamageTaken` | number | Physical damage taken |
| `magicDamageTaken` | number | Magic damage taken |
| `trueDamageTaken` | number | True damage taken |
| `damageSelfMitigated` | number | Damage mitigated |
| `largestCriticalStrike` | number | Largest critical strike |

##### Economy
| Field | Type | Description |
|-------|------|-------------|
| `goldEarned` | number | Total gold earned |
| `goldSpent` | number | Total gold spent |
| `totalMinionsKilled` | number | Minions killed |
| `neutralMinionsKilled` | number | Neutral minions killed |

##### Items
| Field | Type | Description |
|-------|------|-------------|
| `item0` - `item6` | number | Item IDs (0 = empty) |
| `itemsPurchased` | number | Total items purchased |
| `consumablesPurchased` | number | Consumables purchased |

##### Objectives & Structures
| Field | Type | Description |
|-------|------|-------------|
| `turretKills` | number | Turret kills |
| `turretTakedowns` | number | Turret takedown participation |
| `turretsLost` | number | Turrets lost |
| `inhibitorKills` | number | Inhibitor kills |
| `inhibitorTakedowns` | number | Inhibitor takedown participation |
| `inhibitorsLost` | number | Inhibitors lost |
| `baronKills` | number | Baron kills |
| `dragonKills` | number | Dragon kills |
| `nexusKills` | number | Nexus kills |
| `nexusLost` | number | Nexus lost |
| `damageDealtToBuildings` | number | Damage to buildings |
| `damageDealtToObjectives` | number | Damage to objectives |
| `damageDealtToTurrets` | number | Damage to turrets |

##### Spells & Abilities
| Field | Type | Description |
|-------|------|-------------|
| `summoner1Id` | number | Summoner spell 1 ID |
| `summoner2Id` | number | Summoner spell 2 ID |
| `summoner1Casts` | number | Summoner spell 1 casts |
| `summoner2Casts` | number | Summoner spell 2 casts |
| `spell1Casts` - `spell4Casts` | number | Ability casts (Q, W, E, R) |

##### Utility & Vision
| Field | Type | Description |
|-------|------|-------------|
| `visionScore` | number | Vision score |
| `visionWardsBoughtInGame` | number | Control wards bought |
| `wardsPlaced` | number | Wards placed |
| `wardsKilled` | number | Wards killed |
| `detectorWardsPlaced` | number | Detector wards placed |
| `totalHeal` | number | Total healing |
| `totalHealsOnTeammates` | number | Healing on teammates |
| `totalUnitsHealed` | number | Units healed |
| `totalDamageShieldedOnTeammates` | number | Damage shielded |
| `timeCCingOthers` | number | Time CCing others |
| `totalTimeCCDealt` | number | Total CC time dealt |

##### Game State
| Field | Type | Description |
|-------|------|-------------|
| `win` | boolean | Win/loss |
| `timePlayed` | number | Time played (seconds) |
| `totalTimeSpentDead` | number | Time spent dead (seconds) |
| `longestTimeSpentLiving` | number | Longest time alive (seconds) |
| `firstBloodKill` | boolean | Got first blood |
| `firstBloodAssist` | boolean | Assisted first blood |
| `firstTowerKill` | boolean | Got first tower |
| `firstTowerAssist` | boolean | Assisted first tower |
| `gameEndedInEarlySurrender` | boolean | Early surrender |
| `gameEndedInSurrender` | boolean | Surrender |
| `teamEarlySurrendered` | boolean | Team early surrendered |

##### Perks/Runes
| Field | Type | Description |
|-------|------|-------------|
| `perks` | Perks | Runes and stat shards configuration |

###### Perks Object
```json
{
  "statPerks": {
    "defense": 5001,    // Stat shard ID
    "flex": 5008,       // Stat shard ID
    "offense": 5008     // Stat shard ID
  },
  "styles": [
    {
      "description": "primaryStyle",
      "selections": [
        {
          "perk": 8005,   // Rune ID
          "var1": 2968,   // Rune-specific stat
          "var2": 2968,   // Rune-specific stat
          "var3": 0       // Rune-specific stat
        }
        // ... 3 more runes
      ],
      "style": 8000      // Style ID (tree)
    },
    {
      "description": "subStyle",
      "selections": [
        // ... 2 runes
      ],
      "style": 8100      // Secondary style ID
    }
  ]
}
```

##### Challenges
| Field | Type | Description |
|-------|------|-------------|
| `challenges` | Challenges | Object with 100+ challenge stats (KDA, damage per minute, vision score per minute, etc.) |

Key challenge fields:
- `kda`: KDA ratio
- `killParticipation`: Kill participation ratio
- `damagePerMinute`: DPM
- `goldPerMinute`: GPM
- `visionScorePerMinute`: Vision score per minute
- `teamDamagePercentage`: Percentage of team damage
- `damageTakenOnTeamPercentage`: Percentage of team damage taken
- Many game-specific challenges (ace counts, takedowns, etc.)

##### Pings (Communication)
| Field | Type | Description |
|-------|------|-------------|
| `allInPings` | number | All-in pings |
| `assistMePings` | number | Assist me pings |
| `basicPings` | number | Basic pings |
| `commandPings` | number | Command pings |
| `dangerPings` | number | Danger pings |
| `enemyMissingPings` | number | Enemy missing pings |
| `enemyVisionPings` | number | Enemy vision pings |
| `getBackPings` | number | Get back pings |
| `holdPings` | number | Hold pings |
| `needVisionPings` | number | Need vision pings |
| `onMyWayPings` | number | On my way pings |
| `pushPings` | number | Push pings |
| `visionClearedPings` | number | Vision cleared pings |

### Example Request
```bash
curl -X GET 'https://americas.api.riotgames.com/lol/match/v5/matches/NA1_5085285014?api_key=RGAPI-xxxxx'
```

### Example Response Structure
```json
{
  "metadata": {
    "dataVersion": "2",
    "matchId": "NA1_5085285014",
    "participants": ["puuid1", "puuid2", "...10 total"]
  },
  "info": {
    "gameMode": "ARAM",
    "gameDuration": 995,
    "gameCreation": 1723607572627,
    "mapId": 12,
    "participants": [
      {
        "puuid": "...",
        "summonerName": "Ocsiban",
        "championName": "Ashe",
        "kills": 18,
        "deaths": 8,
        "assists": 31,
        "goldEarned": 15319,
        "totalDamageDealtToChampions": 39698,
        "win": true,
        "item0": 3091,
        "item1": 3085,
        // ... 100+ more fields
      }
      // ... 9 more participants
    ]
  }
}
```

### Notes
- Response size is very large (~3000+ lines of JSON)
- Contains extensive stats for all 10 participants
- Challenges object contains detailed performance metrics
- Perks object shows exact rune configuration
- Item IDs correspond to Riot's static data items
- Champion IDs correspond to Riot's static champion data
- Timestamps are in milliseconds (Unix epoch)
- Useful for post-game analysis, stats tracking, and match history displays

### Common Use Cases
1. **Match history display**: Show recent games with KDA, champion, result
2. **Performance analysis**: Analyze damage, gold, CS metrics
3. **Rune/build tracking**: Track popular builds and runes
4. **Player stats aggregation**: Calculate average stats across multiple matches
5. **Team composition analysis**: Analyze team comps and win rates
