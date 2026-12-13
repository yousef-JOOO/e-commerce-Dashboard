import {
  createAsyncThunk,
  createSelector,
  createSlice,
  nanoid,
} from "@reduxjs/toolkit";
import { fetchUser,deleteUser as deleteUserAPI } from "../../APIS/users.api";

export const ROLES = ["Analyst", "Auditor", "Risk manager", "Admin", "Viewer"];

export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetchUser();

    

      return response.data.users;
    } catch (error) {
      

      return rejectWithValue(
        error.response?.data || error.message
      );
    }
  }
);



export const deleteUserThunk = createAsyncThunk(
  "users/deleteUser",
  async (id, { rejectWithValue }) => {
    try {
      const response = await deleteUserAPI(id);

      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message
      );
    }
  }
);


const usersSlice = createSlice({
  name: "users",
  initialState: {
    items: [],
    status: "idle", 
    error: null,
    query: "",
    roleFilter: "All Roles",
    sortAsc: true,
  },
  reducers: {
    setQuery(state, action) {
      state.query = action.payload;
    },
    setRoleFilter(state, action) {
      state.roleFilter = action.payload;
    },
    toggleSort(state) {
      state.sortAsc = !state.sortAsc;
    },
    addUser: {
      reducer(state, action) {
        state.items.push(action.payload);
      },
      prepare(data) {
        return {
          payload: { id: nanoid(), lastLogin: "Never", active: true, ...data },
        };
      },
    },
    updateUser(state, action) {
      const { id, changes } = action.payload;
      const user = state.items.find((u) => u.id === id);
      if (user) Object.assign(user, changes);
    },
    toggleUserStatus(state, action) {
      const user = state.items.find((u) => u.id === action.payload);
      if (user) user.active = !user.active;
    },
    
  },
  
extraReducers: (builder) => {
  builder
    .addCase(fetchUsers.pending, (state) => {
      state.status = "loading";
      state.error = null;
    })
    .addCase(fetchUsers.fulfilled, (state, action) => {

  state.status = "succeeded";
  state.items = Array.isArray(action.payload)
    ? action.payload
    : [];
})
    .addCase(fetchUsers.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.payload || action.error.message;


    })
    .addCase(deleteUserThunk.pending, (state) => {
  state.error = null;
})
.addCase(deleteUserThunk.fulfilled, (state, action) => {
  state.items = state.items.filter(
    (u) => u._id !== action.payload
  );
})
.addCase(deleteUserThunk.rejected, (state, action) => {
  state.error = action.payload || action.error.message;
})
},

});
export const {
  setQuery,
  setRoleFilter,
  toggleSort,
  addUser,
  updateUser,
  toggleUserStatus,
} = usersSlice.actions;

export default usersSlice.reducer;


const selectUsersState = (state) => state.users;


export const selectVisibleUsers = createSelector(
  [selectUsersState],
  (s) => {
    const q = s.query.trim().toLowerCase();

    return s.items
      .filter(
        (u) =>
          s.roleFilter === "All Roles" ||
          u.role === s.roleFilter
      )
      .filter((u) =>
        !q ||
        [
          u.username,
          u.name,
          u.email,
          u.role,
          u.department,
        ].some((f) =>
          String(f ?? "").toLowerCase().includes(q)
        )
      )
      .sort((a, b) => {
        const nameA = String(a.username ?? a.name ?? "");
        const nameB = String(b.username ?? b.name ?? "");

        return s.sortAsc
          ? nameA.localeCompare(nameB)
          : nameB.localeCompare(nameA);
      });
  }
);