# Riot API: League V4 Documentation

## GET /lol/league/v4/leagues/{leagueId}

Get league with given ID, including inactive entries.

### Endpoint
```
GET https://na1.api.riotgames.com/lol/league/v4/leagues/{leagueId}
```

### Path Parameters
- `leagueId` (string): The UUID of the league

### Query Parameters
- `api_key` (string, required): Your Riot API key

### Request Headers
```json
{
  "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36",
  "Accept-Language": "en-US,en;q=0.7",
  "Accept-Charset": "application/x-www-form-urlencoded; charset=UTF-8",
  "Origin": "https://developer.riotgames.com"
}
```

### Response Structure

#### League Object (Root)
| Field | Type | Description |
|-------|------|-------------|
| `tier` | string | The tier of the league (e.g., "IRON", "BRONZE", "SILVER", "GOLD", "PLATINUM", "DIAMOND", "MASTER", "GRANDMASTER", "CHALLENGER") |
| `leagueId` | string | UUID identifier for the league |
| `queue` | string | The queue type (e.g., "RANKED_SOLO_5x5") |
| `name` | string | League name (e.g., "Amumu's Crusaders") |
| `entries` | LeagueEntry[] | Array of league entries (players/summoners) |

#### LeagueEntry Object
| Field | Type | Description |
|-------|------|-------------|
| `puuid` | string | Player UUID (encrypted player identifier) |
| `leaguePoints` | number | Current league points (0-100, 100+ means in promotion series) |
| `rank` | string | Division rank ("I", "II", "III", "IV") |
| `wins` | number | Number of wins in this league |
| `losses` | number | Number of losses in this league |
| `veteran` | boolean | Indicates if player is a veteran (long time in league) |
| `inactive` | boolean | Indicates if player is inactive |
| `freshBlood` | boolean | Indicates if player is new to the league |
| `hotStreak` | boolean | Indicates if player is on a hot streak (winning streak) |
| `miniSeries` | MiniSeries? | Optional: Present when player is in promotion series |

#### MiniSeries Object
| Field | Type | Description |
|-------|------|-------------|
| `target` | number | Number of games needed to win for promotion (typically 3 for division, 5 for tier) |
| `wins` | number | Current wins in promotion series |
| `losses` | number | Current losses in promotion series |
| `progress` | string | Visual representation of series progress (e.g., "WWNNN" = Win, Win, Not played, Not played, Not played) |

### Example Request
```bash
curl -X GET 'https://na1.api.riotgames.com/lol/league/v4/leagues/0003dc0a-d06f-4a0f-872f-bfcc4f526f90?api_key=RGAPI-xxxxx' \
  -H 'User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36' \
  -H 'Accept-Language: en-US,en;q=0.7'
```

### Example Response
```json
{
  "tier": "IRON",
  "leagueId": "0003dc0a-d06f-4a0f-872f-bfcc4f526f90",
  "queue": "RANKED_SOLO_5x5",
  "name": "Amumu's Crusaders",
  "entries": [
    {
      "puuid": "Pg3sIebTHwAdPhuCiHf3BbyvlFAZ5QQfnEH1z3DqoA-sZei-7_BZGpbGZTvbVvpZNzB8cXI_lc5Hyw",
      "leaguePoints": 75,
      "rank": "III",
      "wins": 9,
      "losses": 13,
      "veteran": false,
      "inactive": false,
      "freshBlood": false,
      "hotStreak": false
    },
    {
      "puuid": "R9o4gHip0tFSu7vwVwe4Ca19Q5IHZq4A-QhA-TUjc3ipZXqME7HaaZmDeUp7pt1FS6bLwER6CVewHA",
      "leaguePoints": 100,
      "rank": "I",
      "wins": 13,
      "losses": 24,
      "veteran": false,
      "inactive": false,
      "freshBlood": false,
      "hotStreak": true,
      "miniSeries": {
        "target": 3,
        "wins": 2,
        "losses": 0,
        "progress": "WWNNN"
      }
    }
  ]
}
```

### Notes
- The sample response shows an IRON tier league in RANKED_SOLO_5x5 queue
- Entries can have 100+ league points and be in promotion series (see `miniSeries` field)
- The `miniSeries` object only appears when a player has 100 LP and is in their promotion matches
- Entry count varies by league and tier
- PUUIDs are encrypted identifiers for players
