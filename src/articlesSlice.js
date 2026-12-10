import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

const API_URL = "https://api.sampleapis.com/futurama/episodes";

export const fetchArticles = createAsyncThunk(
  "articles/fetchArticles",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        return rejectWithValue(`The server responded with ${response.status}.`);
      }

      const episodes = await response.json();
      if (!Array.isArray(episodes)) {
        return rejectWithValue("The API returned an unexpected response.");
      }

      return episodes.map((episode, index) => ({
        id: episode.id ?? `episode-${index}`,
        title: episode.title || "Untitled episode",
        description: episode.desc || "No description available.",
        season: String(episode.season ?? "").trim() || "—",
        episodeNumber: String(episode.number ?? "").trim() || "—",
      }));
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Unable to load articles.",
      );
    }
  },
);

const articlesSlice = createSlice({
  name: "articles",
  initialState: {
    items: [],
    status: "idle",
    error: null,
  },
  reducers: {
    addArticle(state, action) {
      state.items.unshift(action.payload);
    },
    updateArticle(state, action) {
      const index = state.items.findIndex(
        (article) => article.id === action.payload.id,
      );
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    deleteArticle(state, action) {
      state.items = state.items.filter(
        (article) => article.id !== action.payload,
      );
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchArticles.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchArticles.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchArticles.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message || "Request failed.";
      });
  },
});

export const { addArticle, updateArticle, deleteArticle } =
  articlesSlice.actions;
export default articlesSlice.reducer;
