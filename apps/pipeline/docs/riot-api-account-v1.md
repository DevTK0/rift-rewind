# Riot API: Account V1 - Account by PUUID

## GET /riot/account/v1/accounts/by-puuid/{puuid}

Get account information by PUUID.

### Endpoint
```
GET https://americas.api.riotgames.com/riot/account/v1/accounts/by-puuid/{puuid}
```

### Path Parameters
- `puuid` (string, required): Player UUID

### Query Parameters
- `api_key` (string, required): Your Riot API key

### Response Structure

Returns an account object.

#### Account Object
| Field | Type | Description |
|-------|------|-------------|
| `puuid` | string | Player UUID |
| `gameName` | string | Riot ID game name |
| `tagLine` | string | Riot ID tagline |

### Example Request
```bash
curl -X GET 'https://americas.api.riotgames.com/riot/account/v1/accounts/by-puuid/NrSx5weAcJT7Pwrofgz3fdbFK0PLYyfo4dGwP9OK65z308KG-q9lbNdIWc4IGWYEcFQScs1w6P5zcw?api_key=RGAPI-xxxxx'
```

### Example Response
```json
{
  "puuid": "NrSx5weAcJT7Pwrofgz3fdbFK0PLYyfo4dGwP9OK65z308KG-q9lbNdIWc4IGWYEcFQScs1w6P5zcw",
  "gameName": "Hide on bush",
  "tagLine": "KR1"
}
```

### Notes
- Uses regional routing endpoint (americas, europe, asia, sea)
- Required to get Riot ID (gameName#tagLine) from PUUID
- Rate limited like other endpoints
