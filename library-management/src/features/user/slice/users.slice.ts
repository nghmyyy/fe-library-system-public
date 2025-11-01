import {
  createAsyncThunk,
  createSlice,
  isPending,
  isRejected,
} from "@reduxjs/toolkit";
import {
  type UpdateMemberResponse,
  type CreateMemberRequest,
  type CreateMemberResponse,
  type DeleteMemberResponse,
  type GetMemberByIdResponse,
  type GetMembersResponse,
  type Member,
  type UpdateMemberRequest,
} from "../type/user.type";
import {
  createMember,
  deleteMember,
  fetchAllMembers,
  fetchMemberById,
  updateMember,
} from "../api/users.api";

type UserState = {
  users: Member[];
  selectedUser: Member | null;
  loading: boolean;
  error: string | null;
};

const initialState: UserState = {
  users: [],
  selectedUser: null,
  loading: false,
  error: null,
};

export const getAllUsers = createAsyncThunk<GetMembersResponse>(
  "users/getAllUsers",
  async () => {
    const response = await fetchAllMembers();
    return response;
  }
);

export const getUserById = createAsyncThunk<
  GetMemberByIdResponse,
  number | string
>("users/getUserById", async (userId) => {
  const response = await fetchMemberById(userId);
  return response;
});

export const createUser = createAsyncThunk<
  CreateMemberResponse,
  CreateMemberRequest
>("users/createUser", async (data) => {
  const res = await createMember(data);
  return res;
});

export const updateUser = createAsyncThunk<
  UpdateMemberResponse,
  { memberId: number | string; data: UpdateMemberRequest }
>("users/updateUser", async ({ memberId, data }) => {
  const res = await updateMember(memberId, data);
  return res;
});

export const deleteUser = createAsyncThunk<
  DeleteMemberResponse,
  number | string
>("users/deleteUser", async (userId) => {
  const res = await deleteMember(userId);
  return res;
});
const userSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    clearSelectedUser: (state) => {
      state.selectedUser = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getAllUsers.fulfilled, (state, action) => {
        state.users = action.payload.members;
        state.loading = false;
      })

      .addCase(getUserById.fulfilled, (state, action) => {
        state.selectedUser = action.payload.member;
        state.loading = false;
      })

      .addCase(createUser.fulfilled, (state, action) => {
        const newUser: Member = {
          ...action.payload.member,
          date_of_membership:
            (action.payload.member as Member).date_of_membership ??
            new Date().toISOString(),
        };
        state.users.push(newUser);
        state.loading = false;
      })

      .addCase(updateUser.fulfilled, (state, action) => {
        const { memberId, data } = action.meta.arg;
        const index = state.users.findIndex((u) => String(u.user_id) === String(memberId));
        if (index !== -1) {
          state.users[index] = { ...state.users[index], ...data };
        }
        state.loading = false;
      })

      .addCase(deleteUser.fulfilled, (state, action) => {
        const deletedId = action.meta.arg;
        state.users = state.users.filter((u) => String(u.user_id) !== String(deletedId));
        state.loading = false;
      })

      .addMatcher(
        isPending(getAllUsers, getUserById, createUser, updateUser, deleteUser),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addMatcher(
        isRejected(
          getAllUsers,
          getUserById,
          createUser,
          updateUser,
          deleteUser
        ),
        (state) => {
          state.loading = false;
        }
      );
  },
});

export const { clearSelectedUser } = userSlice.actions;
export default userSlice.reducer;
