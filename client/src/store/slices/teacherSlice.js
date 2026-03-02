import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";

export const getTeacherDashboardStats = createAsyncThunk(
  "getTeacherDashboardStats" , 
  async (__dirname, thunkAPI) => {
    try {
      const res = await axiosInstance.get("/teacher/fetch-dashboard-stats")
      console.log(res.data.data?.dashboardStats)
      return res.data.data?.dashboardStats || res.data.data;
    } catch (error) {
      toast.error(error.response.data.message || "Failed to fetch dashboard stats")
      return thunkAPI.rejectWithValue(error.response.data.message)
    }
  }
)

const teacherSlice = createSlice({
  name: "teacher",
  initialState: {
    assignedStudents: [],
    files: [],
    pendingRequests: [],
    dashboardStats: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getTeacherDashboardStats.fulfilled, (state,action) => {
      state.dashboardStats = action.payload;

    })
  },
});

export default teacherSlice.reducer;
