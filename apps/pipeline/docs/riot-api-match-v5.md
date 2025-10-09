# Riot API: Match V5 Documentation

## GET /lol/match/v5/matches/by-puuid/{puuid}/ids

Get a list of match IDs by PUUID (Player Universally Unique Identifier).

### Endpoint
```
GET https://americas.api.riotgames.com/lol/match/v5/matches/by-puuid/{puuid}/ids
```

### Important Notes
- **Regional Routing**: Match V5 uses regional endpoints, not platform endpoints
  - Americas: `americas.api.riotgames.com` (NA, BR, LAN, LAS, OCE)
  - Asia: `asia.api.riotgames.com` (KR, JP)
  - Europe: `europe.api.riotgames.com` (EUW, EUNE, TR, RU)
  - SEA: `sea.api.riotgames.com` (PH, SG, TH, TW, VN)

### Path Parameters
- `puuid` (string): The PUUID of the player (obtained from League V4 endpoints or Summoner V4)

### Query Parameters
- `api_key` (string, required): Your Riot API key
- `start` (number, optional): Starting index for pagination (default: 0)
- `count` (number, optional): Number of match IDs to return (default: 20, max: 100)
- `type` (string, optional): Filter by match type (e.g., "ranked", "normal", "tourney", "tutorial")
- `startTime` (number, optional): Unix timestamp for start time filter (epoch seconds)
- `endTime` (number, optional): Unix timestamp for end time filter (epoch seconds)
- `queue` (number, optional): Filter by queue ID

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

Returns an array of match ID strings. Each match ID follows the format: `{PLATFORM}_{MATCH_ID}`

**Type**: `string[]`

### Match ID Format
- Platform prefix (e.g., "NA1", "EUW1", "KR")
- Underscore separator
- Numeric match ID

Example: `"NA1_5085285014"`

### Example Request
```bash
curl -X GET 'https://americas.api.riotgames.com/lol/match/v5/matches/by-puuid/Pg3sIebTHwAdPhuCiHf3BbyvlFAZ5QQfnEH1z3DqoA-sZei-7_BZGpbGZTvbVvpZNzB8cXI_lc5Hyw/ids?api_key=RGAPI-xxxxx' \
  -H 'User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36' \
  -H 'Accept-Language: en-US,en;q=0.7'
```

### Example Response
```json
[
  "NA1_5085285014",
  "NA1_5085254275",
  "NA1_5085227032",
  "NA1_5012629601",
  "NA1_5012607838",
  "NA1_5002889768"
]
```

### Pagination Example
```bash
# Get first 20 matches (default)
GET /lol/match/v5/matches/by-puuid/{puuid}/ids?api_key=xxx

# Get next 20 matches
GET /lol/match/v5/matches/by-puuid/{puuid}/ids?start=20&count=20&api_key=xxx

# Get matches 40-60
GET /lol/match/v5/matches/by-puuid/{puuid}/ids?start=40&count=20&api_key=xxx
```

### Common Use Cases

1. **Get recent ranked matches**:
   ```
   GET /lol/match/v5/matches/by-puuid/{puuid}/ids?type=ranked&count=10&api_key=xxx
   ```

2. **Get matches from specific time period**:
   ```
   GET /lol/match/v5/matches/by-puuid/{puuid}/ids?startTime=1640000000&endTime=1642000000&api_key=xxx
   ```

3. **Get all available matches (paginated)**:
   ```
   Start with count=100, then increment start by 100 until empty array is returned
   ```

### Notes
- Match IDs are returned in reverse chronological order (most recent first)
- By default, returns up to 20 match IDs (can request up to 100 at once)
- Use pagination with `start` and `count` parameters for larger history
- These match IDs can be used with `GET /lol/match/v5/matches/{matchId}` to get full match details
- PUUID must be URL-encoded if it contains special characters (though Riot PUUIDs typically don't)
- Regional routing is critical - using the wrong region (e.g., `na1` instead of `americas`) will result in 403 Forbidden

### Error Responses
- `403 Forbidden`: Wrong regional endpoint or invalid API key
- `404 Not Found`: PUUID does not exist
- `429 Too Many Requests`: Rate limit exceeded
