import { createSlice, createAsyncThunk, isAnyOf } from "@reduxjs/toolkit";
import type { ELendingStatus } from "../../../constants/enum";
import type {
  LendingItem,
  LendingRecord,
  LendingRequest,
} from "../type/lending.type";
import * as lendingApi from "../../lendings/api/lending.api";

interface LendingRequestData {
  request_id: string;
  member_id: string | number;
  items: LendingItem[];
  status: ELendingStatus;
}

interface LendingState {
  lendings: LendingRecord[];
  lendingRequests: LendingRequest[];
  currentRequest: LendingRequestData | null;
  createdRequest: {
    request_id: string;
    status: ELendingStatus;
    items_count: number;
  } | null;
  loading: boolean;
}

const initialState: LendingState = {
  lendings: [],
  lendingRequests: [],
  currentRequest: null,
  createdRequest: null,
  loading: false,
};

// ==================== ASYNC THUNKS ====================

export const fetchAllLendings = createAsyncThunk(
  "lending/fetchAll",
  async () => {
    const response = await lendingApi.fetchAllLendings();
    return response.lendings || [];
  }
);

export const fetchAllLendingRequests = createAsyncThunk(
  "lending/fetchAllLendingRequest",
  async () => {
    const response = await lendingApi.fetchAllLendingRequests();
    return response.requests || [];
  }
);

export const fetchLendingRequestByMemberId = createAsyncThunk(
  "lending/fetchLendingRequestByMemberId",
  async (memberId: string | number) => {
    const response = await lendingApi.fetchLendingRequestsByMemberId(memberId);
    return response.requests || [];
  }
);

export const createLendingRequest = createAsyncThunk(
  "lending/createRequest",
  async (params: { member_id: string | number; book_ids: string[] }) => {
    const response = await lendingApi.createLendingRequest(params);
    return response;
  }
);

export const fetchLendingRequestById = createAsyncThunk(
  "lending/fetchRequest",
  async (requestId: string | number) => {
    const response = await lendingApi.getLendingRequestById(requestId);
    return response;
  }
);

export const confirmLendingRequest = createAsyncThunk(
  "lending/confirm",
  async (requestId: string | number, { dispatch }) => {
    const response = await lendingApi.updateLendingStatus(requestId);
    dispatch(fetchAllLendings());
    dispatch(fetchAllLendingRequests());
    return response;
  }
);

export const checkinBook = createAsyncThunk(
  "lending/checkin",
  async (barcode: string, { dispatch }) => {
    const response = await lendingApi.checkinBook({
      book_item_barcode: barcode,
    });
    dispatch(fetchAllLendings());
    return response;
  }
);

const lendingSlice = createSlice({
  name: "lending",
  initialState,
  reducers: {
    clearCurrentRequest: (state) => {
      state.currentRequest = null;
    },
    clearCreatedRequest: (state) => {
      state.createdRequest = null;
    },
    resetLendingState: () => initialState,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchAllLendings.fulfilled, (state, action) => {
      state.lendings = action.payload;
    });
    builder.addCase(fetchAllLendingRequests.fulfilled, (state, action) => {
      state.lendingRequests = action.payload;
    });

    builder.addCase(
      fetchLendingRequestByMemberId.fulfilled,
      (state, action) => {
        state.lendingRequests = action.payload;
      }
    );
    builder.addCase(createLendingRequest.fulfilled, (state, action) => {
      state.createdRequest = {
        request_id: action.payload.request_id!,
        status: action.payload.status!,
        items_count: action.payload.items_count || 0,
      };
    });

    builder.addCase(fetchLendingRequestById.fulfilled, (state, action) => {
      state.currentRequest = {
        request_id: action.payload.request_id!,
        member_id: action.payload.member_id!,
        items: action.payload.items!,
        status: action.payload.status!,
      };
    });

    builder.addCase(confirmLendingRequest.fulfilled, (state) => {
      state.currentRequest = null;
    });

    // ========== LOADING STATES ==========
    builder
      .addMatcher(
        isAnyOf(
          fetchAllLendings.pending,
          fetchAllLendingRequests.pending,
          fetchLendingRequestByMemberId.pending,
          createLendingRequest.pending,
          fetchLendingRequestById.pending,
          confirmLendingRequest.pending,
          checkinBook.pending
        ),
        (state) => {
          state.loading = true;
        }
      )
      .addMatcher(
        isAnyOf(
          fetchAllLendings.fulfilled,
          fetchAllLendings.rejected,
          fetchAllLendingRequests.fulfilled,
          fetchAllLendingRequests.rejected,
          fetchLendingRequestByMemberId.fulfilled,
          fetchLendingRequestByMemberId.rejected,
          createLendingRequest.fulfilled,
          createLendingRequest.rejected,
          fetchLendingRequestById.fulfilled,
          fetchLendingRequestById.rejected,
          confirmLendingRequest.fulfilled,
          confirmLendingRequest.rejected,
          checkinBook.fulfilled,
          checkinBook.rejected
        ),
        (state) => {
          state.loading = false;
        }
      );
  },
});

// ==================== ACTIONS ====================
export const { clearCurrentRequest, clearCreatedRequest, resetLendingState } =
  lendingSlice.actions;

export default lendingSlice.reducer;
