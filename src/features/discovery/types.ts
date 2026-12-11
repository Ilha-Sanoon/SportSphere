export interface SoccerLeague {
  idLeague: string;
  strLeague: string;
  strSport: string;
  strLeagueAlternate?: string | null;
}

export interface FootballTeam {
  idTeam: string;
  strTeam: string;
  strBadge?: string | null;
  strLogo?: string | null;
  strBanner?: string | null;
  strFanart1?: string | null;
  strStadiumThumb?: string | null;
  strAlternate?: string | null;
  strLeague?: string | null;
  strCountry?: string | null;
  strStadium?: string | null;
  intFormedYear?: string | null;
  strDescriptionEN?: string | null;
}

export interface SoccerLeaguesResponse {
  leagues: SoccerLeague[] | null;
}

export interface FootballTeamsResponse {
  teams: FootballTeam[] | null;
}
