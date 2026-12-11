import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface DiscoveryState {
  selectedLeague: string;
}

const initialState: DiscoveryState = {
  selectedLeague: 'English Premier League',
};

const discoverySlice = createSlice({
  name: 'discovery',
  initialState,
  reducers: {
    selectLeague: (state, action: PayloadAction<string>) => {
      state.selectedLeague = action.payload;
    },
  },
});

export const { selectLeague } = discoverySlice.actions;
export default discoverySlice.reducer;
