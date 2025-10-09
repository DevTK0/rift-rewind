# League of Legends Data Extractor Pipeline - Plan

## Goal
Build a simple TypeScript data extractor that fetches data from the Riot Games API and stores raw results in Convex database.

## Core Components

### 1. API Client
- Fetch data from Riot API with TypeScript
- Handle rate limits (20 req/sec, 100 req/2min)
- Store raw responses in Convex

### 2. Convex Schema
Add tables for:
- Raw API responses
- Jobs/tasks to track what to fetch

### 3. Local Runner
- Simple script to run fetchers locally
- Can be triggered manually or on a schedule

## Project Structure

```
apps/pipeline/
├── src/
│   ├── riot-api.ts          # API client with rate limiting
│   ├── fetchers.ts          # Data fetching functions
│   ├── types.ts             # TypeScript types
│   └── index.ts             # Main runner
├── PLAN.md
├── package.json
└── tsconfig.json
```

## Implementation Steps

### Step 1: Setup
- Add dependencies (axios, convex client)
- Configure TypeScript
- Get Riot API key

### Step 2: Build API Client
- Create client with rate limiting
- Start with one endpoint (e.g., summoner by name)
- Add TypeScript types

### Step 3: Convex Integration
- Define schema for raw API data
- Create mutations to store data
- Test storing responses

### Step 4: Local Execution
- Build simple runner script
- Test fetching and storing data
- Add basic error handling

### Step 5: AWS Lambda (Future)
- Convert to Lambda handler once local version works
- Use EventBridge for scheduling

## Next Steps
1. Setup package.json with dependencies
2. Create basic API client
3. Define Convex schema
4. Build first fetcher (summoner data)
