import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import {
  getAccessories,
  getAccessoryBrands,
  getAccessoryCategories,
} from "../../services/accessoryService";
import type { AccessoryState, SortOption } from "../../types";
export const fetchAccessoryData = createAsyncThunk("accessory/fetchAccessoryData", async () => {
  const [accessories, brands, categories] = await Promise.all([
    getAccessories(),
    getAccessoryBrands(),
    getAccessoryCategories(),
  ]);
  return { accessories, brands, categories };
});
const initialState: AccessoryState = {
  accessories: [],
  brands: [],
  categories: [],
  loading: false,
  error: null,
  keyword: "",
  categoryId: "",
  brandId: "",
  sortBy: "",
  currentPage: 1,
};
const accessorySlice = createSlice({
  name: "accessory",
  initialState,
  reducers: {
    setKeyword(state, action: PayloadAction<string>) {
      state.keyword = action.payload;
      state.currentPage = 1;
    },
    setCategoryId(state, action: PayloadAction<string>) {
      state.categoryId = action.payload;
      state.currentPage = 1;
    },
    setBrandId(state, action: PayloadAction<string>) {
      state.brandId = action.payload;
      state.currentPage = 1;
    },
    setSortBy(state, action: PayloadAction<SortOption>) {
      state.sortBy = action.payload;
      state.currentPage = 1;
    },
    setCurrentPage(state, action: PayloadAction<number>) {
      state.currentPage = action.payload;
    },
    resetFilters(state) {
      state.keyword = "";
      state.categoryId = "";
      state.brandId = "";
      state.sortBy = "";
      state.currentPage = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccessoryData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAccessoryData.fulfilled, (state, action) => {
        state.loading = false;
        state.accessories = action.payload.accessories;
        state.brands = action.payload.brands;
        state.categories = action.payload.categories;
      })
      .addCase(fetchAccessoryData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Đã có lỗi xảy ra";
      });
  },
});
export const {
  setKeyword,
  setCategoryId,
  setBrandId,
  setSortBy,
  setCurrentPage,
  resetFilters,
} = accessorySlice.actions;

export default accessorySlice.reducer;
