// Match V5 Types

export interface MatchDto {
  metadata: MetadataDto;
  info: InfoDto;
}

export interface MetadataDto {
  dataVersion: string;
  matchId: string;
  participants: string[]; // Array of PUUIDs
}

export interface InfoDto {
  gameCreation: number;
  gameDuration: number;
  gameEndTimestamp: number;
  gameId: number;
  gameMode: string;
  gameName: string;
  gameStartTimestamp: number;
  gameType: string;
  gameVersion: string;
  mapId: number;
  participants: ParticipantDto[];
  platformId: string;
  queueId: number;
  teams: TeamDto[];
  tournamentCode?: string;
}

export interface ParticipantDto {
  // Identity
  puuid: string;
  summonerId: string;
  summonerName: string;
  riotIdGameName: string;
  riotIdTagline: string;
  participantId: number;
  teamId: number;

  // Champion
  championId: number;
  championName: string;
  champLevel: number;
  champExperience: number;

  // Combat stats
  kills: number;
  deaths: number;
  assists: number;
  doubleKills: number;
  tripleKills: number;
  quadraKills: number;
  pentaKills: number;
  unrealKills: number;
  largestKillingSpree: number;
  largestMultiKill: number;

  // Damage
  totalDamageDealt: number;
  totalDamageDealtToChampions: number;
  totalDamageTaken: number;
  physicalDamageDealt: number;
  physicalDamageDealtToChampions: number;
  magicDamageDealt: number;
  magicDamageDealtToChampions: number;
  trueDamageDealt: number;
  trueDamageDealtToChampions: number;
  largestCriticalStrike: number;
  damageDealtToBuildings: number;
  damageDealtToObjectives: number;
  damageDealtToTurrets: number;

  // Healing & Shielding
  totalHeal: number;
  totalHealsOnTeammates: number;
  totalDamageShieldedOnTeammates: number;
  totalUnitsHealed: number;

  // Mitigation
  damageSelfMitigated: number;
  physicalDamageTaken: number;
  magicDamageTaken: number;
  trueDamageTaken: number;

  // Gold & Economy
  goldEarned: number;
  goldSpent: number;
  totalMinionsKilled: number;
  neutralMinionsKilled: number;

  // Vision
  visionScore: number;
  wardsPlaced: number;
  wardsKilled: number;
  detectorWardsPlaced: number;
  visionWardsBoughtInGame: number;

  // Objectives
  turretKills: number;
  turretTakedowns: number;
  turretsLost: number;
  inhibitorKills: number;
  inhibitorTakedowns: number;
  inhibitorsLost: number;
  objectivesStolen: number;
  objectivesStolenAssists: number;

  // CC
  timeCCingOthers: number;
  totalTimeCCDealt: number;
  totalTimeSpentDead: number;

  // Items
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number; // Trinket

  // Summoner Spells
  summoner1Id: number;
  summoner2Id: number;
  summoner1Casts: number;
  summoner2Casts: number;

  // Perks/Runes
  perks: PerksDto;

  // Game state
  win: boolean;
  gameEndedInEarlySurrender: boolean;
  gameEndedInSurrender: boolean;
  teamEarlySurrendered: boolean;

  // Miscellaneous
  longestTimeSpentLiving: number;
  firstBloodKill: boolean;
  firstBloodAssist: boolean;
  firstTowerKill: boolean;
  firstTowerAssist: boolean;
  consumablesPurchased: number;
  itemsPurchased: number;
  spell1Casts: number;
  spell2Casts: number;
  spell3Casts: number;
  spell4Casts: number;
  totalAllyJungleMinionsKilled: number;
  totalEnemyJungleMinionsKilled: number;
}

export interface PerksDto {
  statPerks: PerkStatsDto;
  styles: PerkStyleDto[];
}

export interface PerkStatsDto {
  defense: number;
  flex: number;
  offense: number;
}

export interface PerkStyleDto {
  description: string;
  selections: PerkStyleSelectionDto[];
  style: number;
}

export interface PerkStyleSelectionDto {
  perk: number;
  var1: number;
  var2: number;
  var3: number;
}

export interface TeamDto {
  bans: BanDto[];
  objectives: ObjectivesDto;
  teamId: number;
  win: boolean;
}

export interface BanDto {
  championId: number;
  pickTurn: number;
}

export interface ObjectivesDto {
  baron: ObjectiveDto;
  champion: ObjectiveDto;
  dragon: ObjectiveDto;
  inhibitor: ObjectiveDto;
  riftHerald: ObjectiveDto;
  tower: ObjectiveDto;
}

export interface ObjectiveDto {
  first: boolean;
  kills: number;
}
