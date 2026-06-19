import Movie from "../models/Movie.js";
import Show from "../models/Show.js";
import { inngest } from "../inngest/index.js";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const tmdbFetch = async (endpoint, retries = 3) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();

      const timeout = setTimeout(() => {
        controller.abort();
      }, 30000);

      const response = await fetch(`${TMDB_BASE_URL}${endpoint}`, {
        method: "GET",
        signal: controller.signal,
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
          "User-Agent": "SHOWTIME-local-dev",
        },
      });

      clearTimeout(timeout);

      if (!response.ok) {
        throw new Error(`TMDB API failed with status ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.log(`TMDB fetch attempt ${attempt} failed:`, error.message);

      if (attempt === retries) {
        throw error;
      }

      await sleep(2000);
    }
  }
};

// API to get now playing movies from TMDB API
export const getNowPlayingMovies = async (req, res) => {
  try {
    if (!process.env.TMDB_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "TMDB_API_KEY is missing in server/.env",
      });
    }

    const data = await tmdbFetch("/movie/now_playing");

    res.status(200).json({
      success: true,
      movies: data.results,
    });
  } catch (error) {
    console.log("TMDB ERROR MESSAGE:", error.message);
    console.log("TMDB ERROR CODE:", error.code);

    res.status(500).json({
      success: false,
      message: "Failed to fetch now playing movies from TMDB",
      error: error.message,
      code: error.code,
    });
  }
};

// API to add a new show to the database
export const addShow = async (req, res) => {
  try {
    const { movieId, showsInput, showPrice } = req.body;

    if (!movieId || !showsInput || !showPrice) {
      return res.status(400).json({
        success: false,
        message: "movieId, showsInput and showPrice are required.",
      });
    }

    let movie = await Movie.findById(movieId);

    if (!movie) {
      console.log("Fetching movie details for:", movieId);

      const movieApiData = await tmdbFetch(`/movie/${movieId}`);

      console.log("Movie details fetched");

      let movieCreditsData = { cast: [] };

      try {
        console.log("Fetching movie credits for:", movieId);

        movieCreditsData = await tmdbFetch(`/movie/${movieId}/credits`);

        console.log("Movie credits fetched");
      } catch (creditError) {
        console.log("Credits fetch failed, continuing without cast.");
      }

      const movieDetails = {
        _id: movieId,
        title: movieApiData.title,
        overview: movieApiData.overview,
        poster_path: movieApiData.poster_path,
        backdrop_path: movieApiData.backdrop_path,
        genres: movieApiData.genres || [],
        casts: movieCreditsData.cast || [],
        release_date: movieApiData.release_date,
        original_language: movieApiData.original_language,
        tagline: movieApiData.tagline || "",
        vote_average: movieApiData.vote_average,
        runtime: movieApiData.runtime || 0,
      };

      movie = await Movie.create(movieDetails);

      console.log("Movie saved in database");
    }

    const showsToCreate = [];

    showsInput.forEach((show) => {
      const showDate = show.date;

      show.time.forEach((time) => {
        const dateTimeString = `${showDate}T${time}`;

        showsToCreate.push({
          movie: movieId,
          showDateTime: new Date(dateTimeString),
          showPrice,
          occupiedSeats: {},
        });
      });
    });

    if (showsToCreate.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one show time.",
      });
    }

    await Show.insertMany(showsToCreate);

    console.log("Shows saved in database");

    // Inngest is optional for local setup
    try {
      await inngest.send({
        name: "app/show.added",
        data: { movieTitle: movie.title },
      });
    } catch (inngestError) {
      console.log("Inngest skipped:", inngestError.message);
    }

    res.status(201).json({
      success: true,
      message: "Show Added successfully.",
    });
  } catch (error) {
    console.log("ADD SHOW ERROR MESSAGE:", error.message);
    console.log("ADD SHOW ERROR CODE:", error.code);

    res.status(500).json({
      success: false,
      message: "Failed to add show.",
      error: error.message,
      code: error.code,
    });
  }
};

// API to get all shows from the database
export const getShows = async (req, res) => {
  try {
    const shows = await Show.find({ showDateTime: { $gte: new Date() } })
      .populate("movie")
      .sort({ showDateTime: 1 });

    const uniqueShows = new Map();

    shows.forEach((show) => {
      if (show.movie && !uniqueShows.has(show.movie._id.toString())) {
        uniqueShows.set(show.movie._id.toString(), show.movie);
      }
    });

    res.status(200).json({
      success: true,
      shows: Array.from(uniqueShows.values()),
    });
  } catch (error) {
    console.log("GET SHOWS ERROR:", error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// API to get a single show from the database
export const getShow = async (req, res) => {
  try {
    const { movieId } = req.params;

    const shows = await Show.find({
      movie: movieId,
      showDateTime: { $gte: new Date() },
    });

    const movie = await Movie.findById(movieId);
    const dateTime = {};

    shows.forEach((show) => {
      const date = show.showDateTime.toISOString().split("T")[0];

      if (!dateTime[date]) {
        dateTime[date] = [];
      }

      dateTime[date].push({
        time: show.showDateTime,
        showId: show._id,
      });
    });

    res.status(200).json({
      success: true,
      movie,
      dateTime,
    });
  } catch (error) {
    console.log("GET SINGLE SHOW ERROR:", error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};