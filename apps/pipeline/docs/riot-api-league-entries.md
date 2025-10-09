# Riot API: League V4 - Entries by Queue/Tier/Division

## GET /lol/league/v4/entries/{queue}/{tier}/{division}

Get all league entries for a specific queue, tier, and division.

### Endpoint
```
GET https://na1.api.riotgames.com/lol/league/v4/entries/{queue}/{tier}/{division}
```

### Path Parameters
- `queue` (string): Queue type
  - `RANKED_SOLO_5x5` - Ranked Solo/Duo
  - `RANKED_FLEX_SR` - Ranked Flex
  - `RANKED_FLEX_TT` - Ranked Flex (Twisted Treeline, deprecated)

- `tier` (string): Tier
  - `IRON`, `BRONZE`, `SILVER`, `GOLD`, `PLATINUM`, `EMERALD`, `DIAMOND`
  - Note: `MASTER`, `GRANDMASTER`, `CHALLENGER` use different endpoints

- `division` (string): Division within tier
  - `I`, `II`, `III`, `IV`

### Query Parameters
- `api_key` (string, required): Your Riot API key
- `page` (number, optional): Page number for pagination (default: 1)

### Response Structure

Returns an array of league entry objects.

#### LeagueEntry Object
| Field | Type | Description |
|-------|------|-------------|
| `leagueId` | string | UUID of the league |
| `queueType` | string | Queue type (e.g., "RANKED_SOLO_5x5") |
| `tier` | string | Tier (e.g., "DIAMOND") |
| `rank` | string | Division rank ("I", "II", "III", "IV") |
| `puuid` | string | Player UUID |
| `leaguePoints` | number | Current LP (0-100) |
| `wins` | number | Number of wins |
| `losses` | number | Number of losses |
| `veteran` | boolean | Veteran status |
| `inactive` | boolean | Inactive status |
| `freshBlood` | boolean | Fresh blood status |
| `hotStreak` | boolean | Hot streak status |

### Pagination
- Each page returns ~205 entries
- Use `page` parameter to paginate through results
- Empty array indicates no more pages

### Example Request
```bash
curl -X GET 'https://na1.api.riotgames.com/lol/league/v4/entries/RANKED_SOLO_5x5/DIAMOND/I?page=1&api_key=RGAPI-xxxxx'
```

### Example Response
```json
[
  {
    "leagueId": "ee39ec47-96ce-4c42-a670-957cc6b107f4",
    "queueType": "RANKED_SOLO_5x5",
    "tier": "DIAMOND",
    "rank": "I",
    "puuid": "NrSx5weAcJT7Pwrofgz3fdbFK0PLYyfo4dGwP9OK65z308KG-q9lbNdIWc4IGWYEcFQScs1w6P5zcw",
    "leaguePoints": 36,
    "wins": 42,
    "losses": 37,
    "veteran": false,
    "inactive": false,
    "freshBlood": false,
    "hotStreak": false
  }
]
```

### Use Cases

**Player Discovery:**
- Get random sample of players from specific rank/division
- Build dataset for statistical analysis
- Track ladder progression

**Sampling Strategy:**
```
For 100 players per rank:
- DIAMOND I: page 1 (get 100 random from ~205)
- DIAMOND II: page 1 (get 100 random)
- etc.

This gives stratified sampling across all divisions.
```

### Notes
- Returns ~205 entries per page
- Players are sorted by LP (highest first)
- PUUID can be used directly with Match V5 API
- Only works for Iron through Diamond
- Master/Grandmaster/Challenger need different endpoint (`/lol/league/v4/masterleagues/by-queue/{queue}`)
- Regional endpoint (na1, euw1, etc.) not regional routing endpoint

---

## High Elo Endpoints

### GET /lol/league/v4/challengerleagues/by-queue/{queue}
### GET /lol/league/v4/grandmasterleagues/by-queue/{queue}
### GET /lol/league/v4/masterleagues/by-queue/{queue}

Get the entire Challenger, Grandmaster, or Master league for a specific queue.

### Endpoint
```
GET https://na1.api.riotgames.com/lol/league/v4/challengerleagues/by-queue/RANKED_SOLO_5x5
GET https://na1.api.riotgames.com/lol/league/v4/grandmasterleagues/by-queue/RANKED_SOLO_5x5
GET https://na1.api.riotgames.com/lol/league/v4/masterleagues/by-queue/RANKED_SOLO_5x5
```

### Path Parameters
- `queue` (string): Queue type (e.g., `RANKED_SOLO_5x5`, `RANKED_FLEX_SR`)

### Query Parameters
- `api_key` (string, required): Your Riot API key

### Response Structure

Returns a single league object containing all players in that tier.

#### League Object
| Field | Type | Description |
|-------|------|-------------|
| `tier` | string | Tier ("CHALLENGER", "GRANDMASTER", or "MASTER") |
| `leagueId` | string | UUID of the league |
| `queue` | string | Queue type |
| `name` | string | League name (e.g., "Ryze's Rangers") |
| `entries` | Entry[] | Array of all players in this league |

#### Entry Object
| Field | Type | Description |
|-------|------|-------------|
| `puuid` | string | Player UUID |
| `leaguePoints` | number | Current LP |
| `rank` | string | Always "I" for these tiers |
| `wins` | number | Number of wins |
| `losses` | number | Number of losses |
| `veteran` | boolean | Veteran status |
| `inactive` | boolean | Inactive status |
| `freshBlood` | boolean | Fresh blood status |
| `hotStreak` | boolean | Hot streak status |

### Example Response
```json
{
  "tier": "CHALLENGER",
  "leagueId": "06266758-d1f6-3eb1-9568-00bd6fc728b3",
  "queue": "RANKED_SOLO_5x5",
  "name": "Ryze's Rangers",
  "entries": [
    {
      "puuid": "x6QhDC0f6DXWZkp5FHjsSxqJciJ0nWhOASyYSKa51r2iOIDZ7rO5ru9CWC31gZrh08Sl_oWcZwxOGg",
      "leaguePoints": 2016,
      "rank": "I",
      "wins": 523,
      "losses": 428,
      "veteran": true,
      "inactive": false,
      "freshBlood": false,
      "hotStreak": true
    }
  ]
}
```

### League Sizes (NA1)
- **Challenger**: ~300 players (top 300)
- **Grandmaster**: ~700 players (rank 301-1000)
- **Master**: ~6,500 players

### Notes
- Returns ALL players in one response (no pagination)
- Master tier can be quite large (~6500+ players)
- Entries are sorted by LP (highest first)
- Use these endpoints instead of the entries endpoint for high elo ranks
- No division field (these tiers don't have divisions)
