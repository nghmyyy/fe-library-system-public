import { createAsyncThunk, createSlice, isAnyOf } from "@reduxjs/toolkit";
import type {
  CreateRackRequest,
  CreateRackResponse,
  GetRackByIdResponse,
  GetRacksResponse,
  Racks,
  UpdateRackRequest,
} from "../type/racks.type";
import {
  createRack,
  deleteRackById,
  getAllRacks,
  getRackById,
  updateRackById,
} from "../api/racks.api";

type RacksState = {
  racks: Racks[];
  selectedRack?: Racks;
  loading: boolean;
};

const initialState: RacksState = {
  racks: [],
  selectedRack: undefined,
  loading: false,
};

//Async thunks

export const fetchAllRacks = createAsyncThunk(
  "racks/fetchAllRacks",
  async (): Promise<GetRacksResponse> => {
    const response = await getAllRacks();
    return response;
  }
);

export const fetchRackById = createAsyncThunk(
  "racks/fetchRackById",
  async (rackId: string): Promise<GetRackByIdResponse> => {
    const response = await getRackById(rackId);
    return response;
  }
);

export const createNewRack = createAsyncThunk(
  "racks/createNewRack",
  async (data: CreateRackRequest): Promise<CreateRackResponse> => {
    const response = await createRack(data);
    return response;
  }
);

export const updateRack = createAsyncThunk(
  "racks/updateRack",
  async ({
    rackId,
    data,
  }: {
    rackId: string;
    data: UpdateRackRequest;
  }): Promise<{ message: string }> => {
    const response = await updateRackById(rackId, data);
    return response;
  }
);

export const deleteRack = createAsyncThunk(
  "racks/deleteRack",
  async (rackId: string): Promise<{ message: string }> => {
    const response = await deleteRackById(rackId);
    return response;
  }
);

const racksSlice = createSlice({
  name: "racks",
  initialState,
  reducers: {
    clearSelectedRack: (state) => {
      state.selectedRack = undefined;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllRacks.fulfilled, (state, action) => {
        state.racks = action.payload.racks;
      })
      .addCase(fetchRackById.fulfilled, (state, action) => {
        state.selectedRack = action.payload.rack;
      })
      .addCase(createNewRack.fulfilled, (state, action) => {
        if (action.payload.rack) {
          state.racks.push(action.payload.rack);
        }
      })
      .addCase(deleteRack.fulfilled, (state, action) => {
        const deletedId = action.meta.arg;
        state.racks = state.racks.filter((rack) => rack.id !== deletedId);
      })
      .addMatcher(
        isAnyOf(
          fetchAllRacks.pending,
          fetchRackById.pending,
          createNewRack.pending,
          updateRack.pending,
          deleteRack.pending
        ),
        (state) => {
          state.loading = true;
        }
      )
      .addMatcher(
        isAnyOf(
          fetchAllRacks.fulfilled,
          fetchAllRacks.rejected,
          fetchRackById.fulfilled,
          fetchRackById.rejected,
          createNewRack.fulfilled,
          createNewRack.rejected,
          updateRack.fulfilled,
          updateRack.rejected,
          deleteRack.fulfilled,
          deleteRack.rejected
        ),
        (state) => {
          state.loading = false;
        }
      );
  },
});

export const { clearSelectedRack } = racksSlice.actions;

export default racksSlice.reducer;
