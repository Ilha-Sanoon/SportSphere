import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  FootballTeamsResponse,
  SoccerLeaguesResponse,
} from '../types';

export const sportsApi = createApi({
  reducerPath: 'sportsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://www.thesportsdb.com/api/v1/json/123/',
  }),
  endpoints: (builder) => ({
    getSoccerLeagues: builder.query<SoccerLeaguesResponse, void>({
      query: () => 'all_leagues.php?s=Soccer',
    }),
    getTeamsByLeague: builder.query<FootballTeamsResponse, string>({
      query: (leagueName) => ({
        url: 'search_all_teams.php',
        params: { l: leagueName },
      }),
    }),
    getTeamById: builder.query<FootballTeamsResponse, string>({
      query: (teamId) => ({
        url: 'lookupteam.php',
        params: { id: teamId },
      }),
    }),
  }),
});

export const {
  useGetSoccerLeaguesQuery,
  useGetTeamsByLeagueQuery,
  useGetTeamByIdQuery,
} = sportsApi;
