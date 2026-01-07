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
  type GetUsersResponse,
  type User,
  type CreateUserByAdminRequest,
  type CreateUserByAdminResponse,
} from "../type/user.type";
import {
  changeUserRole,
  createMember,
  deleteMember,
  fetchAllMembers,
  fetchMemberById,
  fetchUser,
  updateMember,
  createUserByAdmin,
  deleteUserByAdmin,
  resetUserPasswordByAdmin,
} from "../api/users.api";
import type { EUserRole } from "../../../constants/enum";

type UserState = {
  users: Member[];
  systemUsers: User[];
  selectedUser: Member | null;
  loading: boolean;
};

const initialState: UserState = {
  users: [],
  systemUsers: [],
  selectedUser: null,
  loading: false,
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

export const getUser = createAsyncThunk<GetUsersResponse>(
  "users/getUser",
  async () => {
    const response = await fetchUser();
    return response;
  }
);

export const updateUserRole = createAsyncThunk<
  {
    message: string;
    userId: number | string;
    newRole: EUserRole;
  },
  { userId: number | string; role: EUserRole }
>("users/updateUserRole", async ({ userId, role }) => {
  const response = await changeUserRole(userId, role);
  return {
    ...response,
    newRole: role as EUserRole,
  };
});

export const createSystemUser = createAsyncThunk<
  CreateUserByAdminResponse,
  CreateUserByAdminRequest
>("users/createSystemUser", async (data) => {
  const response = await createUserByAdmin(data);
  return response;
});

export const deleteSystemUser = createAsyncThunk<
  { message: string; userId: string | number },
  string | number
>("users/deleteSystemUser", async (userId) => {
  const response = await deleteUserByAdmin(userId);
  return response;
});

export const resetUserPassword = createAsyncThunk<
  { message: string; userId: string | number },
  { userId: string | number; newPassword: string }
>("users/resetUserPassword", async ({ userId, newPassword }) => {
  const response = await resetUserPasswordByAdmin(userId, newPassword);
  return response;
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
        const index = state.users.findIndex(
          (u) => String(u.user_id) === String(memberId)
        );
        if (index !== -1) {
          state.users[index] = { ...state.users[index], ...data };
        }
        state.loading = false;
      })

      .addCase(deleteUser.fulfilled, (state, action) => {
        const deletedId = action.meta.arg;
        state.users = state.users.filter(
          (u) => String(u.user_id) !== String(deletedId)
        );
        state.loading = false;
      })

      .addCase(getUser.fulfilled, (state, action) => {
        state.systemUsers = action.payload.users ?? [];
        state.loading = false;
      })

      .addCase(updateUserRole.fulfilled, (state, action) => {
        const { userId, newRole } = action.payload;

        const index = state.systemUsers.findIndex(
          (u) => String(u.id) === String(userId)
        );

        if (index !== -1) {
          state.systemUsers[index].role = newRole;
        }

        state.loading = false;
      })

      .addCase(createSystemUser.fulfilled, (state, action) => {
        if (action.payload.user) {
          state.systemUsers.push(action.payload.user);
        }
        state.loading = false;
      })
      .addCase(deleteSystemUser.fulfilled, (state, action) => {
        const deletedId = action.meta.arg;
        state.systemUsers = state.systemUsers.filter(
          (u) => String(u.id) !== String(deletedId)
        );
        state.loading = false;
      })

      .addMatcher(
        isPending(
          getAllUsers,
          getUserById,
          createUser,
          updateUser,
          deleteUser,
          getUser,
          updateUserRole,
          createSystemUser,
          createSystemUser,
          deleteSystemUser,
          resetUserPassword
        ),
        (state) => {
          state.loading = true;
        }
      )

      .addMatcher(
        isRejected(
          getAllUsers,
          getUserById,
          createUser,
          updateUser,
          deleteUser,
          getUser,
          updateUserRole,
          createSystemUser,
          createSystemUser,
          deleteSystemUser,
          resetUserPassword
        ),
        (state) => {
          state.loading = false;
        }
      );
  },
});

export const { clearSelectedUser } = userSlice.actions;
export default userSlice.reducer;
