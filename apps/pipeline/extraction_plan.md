# League of Legends Data Extractor Pipeline - Plan

## Goal
Build a TypeScript data pipeline that fetches League of Legends match data from the Riot Games API and stores it in Convex database.

## Core Components

### 1. Convex Actions (Riot API Integration)
- Fetch data from Riot API endpoints
- Handle rate limits (100 req/2min per API key)
- Store raw match data in Convex
- Self-scheduling using Convex scheduler

### 2. Convex Schema
Tables:
- **players**: Discovered players with puuid, riotId, tier/division
- **matches**: Unique ranked solo queue matches with full API data
- **fetchJobs**: Jobs tracking match discovery and fetching per player
- **workers**: Track worker activity and job claims

### 3. Local Trigger Scripts
Scripts to initiate pipeline tasks:
- **discover-players.ts**: Discover players across all tiers/divisions
- **index.ts**: Start job processing for a worker
- **check-job.ts**: Inspect job status for debugging

## Current Architecture

```
apps/pipeline/
├── src/
│   ├── discover-players.ts   # Discover players by tier
│   ├── index.ts              # Start job processor
│   ├── check-job.ts          # Debug job status
│   └── backfill-player-ids.ts
├── PLAN.md
├── package.json
└── tsconfig.json

packages/database/convex/
├── schema.ts                 # Convex database schema
├── actions.ts                # Riot API integration + scheduling
├── mutations.ts              # Data write operations
└── queries.ts                # Data read operations
```

## Pipeline Flow

### Phase 1: Player Discovery
1. Script calls `discoverPlayers` action with tier/division
2. Fetches players from League API
3. Creates player records and fetch jobs
4. Stores in Convex

### Phase 2: Match ID Discovery
1. `fetchPlayerMatchIds` action fetches match IDs for player
2. Batches of 100 match IDs per request (up to 80 requests/run)
3. Continues until all match IDs discovered
4. Self-schedules next run every 2 minutes using `ctx.scheduler`

### Phase 3: Match Data Fetching
1. `processFetchJobs` action fetches full match data
2. Skips already-stored matches
3. Processes up to 80 matches per run
4. Self-schedules next run every 2 minutes
5. Marks job complete when all matches processed

## Implemented Features

✅ Multi-tier player discovery (Iron → Challenger)
✅ Rate limit handling (80 requests per 2-minute window)
✅ Job queue with worker claiming system
✅ Self-scheduling pipeline using Convex scheduler
✅ Duplicate match deduplication
✅ Season 2025 ranked solo queue filtering
✅ Worker activity tracking
✅ Progress tracking per job

## Key Design Decisions

- **Convex Scheduled Functions**: Pipeline self-schedules using `ctx.scheduler.runAfter()` instead of external schedulers (AWS Lambda/EventBridge not needed)
- **Two-Phase Processing**: Separate match ID discovery from match data fetching for efficiency
- **Worker System**: Support multiple API keys via worker IDs for parallel processing
- **Idempotent Operations**: Safe to re-run; skips existing matches and players
