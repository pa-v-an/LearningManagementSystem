import {
  configureStore,
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";
import api from "../services/api";

export const fetchMe = createAsyncThunk(
  "auth/me",
  async () => (await api.get("/auth/me")).data.user,
);
export const login = createAsyncThunk(
  "auth/login",
  async (data) => (await api.post("/auth/login", data)).data.user,
);
export const register = createAsyncThunk(
  "auth/register",
  async (data) => (await api.post("/auth/register", data)).data.user,
);
export const fetchCourses = createAsyncThunk(
  "courses/list",
  async (search = "") =>
    (await api.get("/courses", { params: { search } })).data.courses,
);

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, loading: false, error: null },
  reducers: {
    clearAuth: (s) => {
      s.user = null;
      s.error = null;
    },
  },
  extraReducers: (b) => {
    [login, register, fetchMe].forEach((thunk) => {
      b.addCase(thunk.pending, (s) => {
        s.loading = true;
        s.error = null;
      })
        .addCase(thunk.fulfilled, (s, a) => {
          s.loading = false;
          s.user = a.payload;
        })
        .addCase(thunk.rejected, (s, a) => {
          s.loading = false;
          s.error = a.error.message;
          if (thunk === fetchMe) s.user = null;
        });
    });
  },
});
const courseSlice = createSlice({
  name: "courses",
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (b) =>
    b
      .addCase(fetchCourses.pending, (s) => {
        s.loading = true;
      })
      .addCase(fetchCourses.fulfilled, (s, a) => {
        s.loading = false;
        s.items = a.payload;
      })
      .addCase(fetchCourses.rejected, (s, a) => {
        s.loading = false;
        s.error = a.error.message;
      }),
});
export const { clearAuth } = authSlice.actions;
export const store = configureStore({
  reducer: { auth: authSlice.reducer, courses: courseSlice.reducer },
});
