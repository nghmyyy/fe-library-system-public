import { createSlice, createAsyncThunk, isAnyOf } from "@reduxjs/toolkit";
import { ELendingStatus } from "../../../constants/enum";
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
  overdueLendings: Array<LendingRecord & { days_overdue: number }>;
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
  overdueLendings: [],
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
  async (requestId: string | number) => {
    const response = await lendingApi.updateLendingStatus(requestId);
    return { ...response, requestId };
  }
);

export const checkinBook = createAsyncThunk(
  "lending/checkin",
  async (barcode: string) => {
    const response = await lendingApi.checkinBook({
      book_item_barcode: barcode,
    });
    return { ...response, barcode };
  }
);

export const rejectLendingRequest = createAsyncThunk(
  "lending/rejected",
  async (params: { id: string; reason?: string }) => {
    const response = await lendingApi.rejectLendingRequest(
      params.id,
      params.reason
    );
    return response;
  }
);

export const cancelLendingRequest = createAsyncThunk(
  "lending/cancel",
  async (params: { id: string; member_id: string }) => {
    const response = await lendingApi.cancelLendingRequest(
      params.id,
      params.member_id
    );
    return response;
  }
);

export const fetchOverdueLendings = createAsyncThunk(
  "lending/fetchOverdue",
  async () => {
    const response = await lendingApi.fetchOverdueLendings();
    return response.overdue_lendings || [];
  }
);

export const sendOverdueReminder = createAsyncThunk(
  "lending/sendReminder",
  async (lendingId: string) => {
    const response = await lendingApi.sendOverdueReminder(lendingId);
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

    builder.addCase(confirmLendingRequest.fulfilled, (state, action) => {
      const requestId = action.payload.requestId;

      // Clear current request
      state.currentRequest = null;

      // Update lending requests status
      state.lendingRequests = state.lendingRequests.map((req) =>
        req.id === requestId ? { ...req, status: "completed" } : req
      );

      // Update lendings status for this request
      state.lendings = state.lendings.map((lending) =>
        lending.requested_id === requestId
          ? { ...lending, status: ELendingStatus.ACTIVE }
          : lending
      );
    });

    builder.addCase(checkinBook.fulfilled, (state, action) => {
      const barcode = action.payload.barcode;

      // Update the lending record to mark as returned
      state.lendings = state.lendings.map((lending) =>
        lending.book_item_barcode === barcode
          ? {
            ...lending,
            status: ELendingStatus.RETURNED,
            return_date: new Date(),
          }
          : lending
      );
    });

    builder.addCase(rejectLendingRequest.fulfilled, (state, action) => {
      const requestId = action.payload.request_id;

      // Clear current request if it matches
      if (state.currentRequest?.request_id === requestId) {
        state.currentRequest = null;
      }

      // Update lending requests
      state.lendingRequests = state.lendingRequests.map((req) =>
        req.id === requestId ? { ...req, status: "cancelled" } : req
      );

      // Remove any related lending records that might exist
      // (in case the request was partially processed)
      state.lendings = state.lendings.filter(
        (lending) => lending.requested_id !== requestId
      );
    });
    builder.addCase(cancelLendingRequest.fulfilled, (state, action) => {
      const requestId = action.payload.request_id;

      // Clear current request if it matches
      if (state.currentRequest?.request_id === requestId) {
        state.currentRequest = null;
      }

      // Update lending requests status → cancelled
      state.lendingRequests = state.lendingRequests.map((req) =>
        req.id === requestId ? { ...req, status: "cancelled" } : req
      );

      // Update lendings status → cancelled (keep records for UI display)
      state.lendings = state.lendings.map((lending) =>
        lending.requested_id === requestId
          ? { ...lending, status: "cancelled" }
          : lending
      );
    });

    builder.addCase(fetchOverdueLendings.fulfilled, (state, action) => {
      state.overdueLendings = action.payload;
    });

    builder.addCase(sendOverdueReminder.fulfilled, (state, action) => {
      // Update last_reminder_sent for the lending in overdueLendings
      const lendingId = action.payload.lending_id;
      state.overdueLendings = state.overdueLendings.map((lending) =>
        lending.id === lendingId
          ? { ...lending, last_reminder_sent: new Date() }
          : lending
      );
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
          checkinBook.pending,
          rejectLendingRequest.pending,
          cancelLendingRequest.pending,
          fetchOverdueLendings.pending,
          sendOverdueReminder.pending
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
          checkinBook.rejected,
          rejectLendingRequest.fulfilled,
          rejectLendingRequest.rejected,
          cancelLendingRequest.rejected,
          cancelLendingRequest.fulfilled,
          fetchOverdueLendings.fulfilled,
          fetchOverdueLendings.rejected,
          sendOverdueReminder.fulfilled,
          sendOverdueReminder.rejected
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
