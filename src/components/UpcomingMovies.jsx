import React, { useEffect, useState } from "react";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w92";

// Format date as YYYY-MM-DD
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Get first and last date of current month
function getMonthDetails() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  return {
    startDate: formatDate(new Date(year, month, 1)),
    endDate: formatDate(new Date(year, month + 1, 0)),
    monthName: today.toLocaleString("en-US", {
      month: "long",
      year: "numeric",
    }),
  };
}

export default function UpcomingTable() {
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Pagination state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const [monthDetails] = useState(getMonthDetails);

  const { startDate, endDate, monthName } = monthDetails;
  const [expandedMovie, setExpandedMovie] = useState(null);

  // Fetch genres once
  useEffect(() => {
    async function fetchGenres() {
      if (!API_KEY) return;

      try {
        const response = await fetch(
          `${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=en-US`
        );

        if (!response.ok) {
          throw new Error("Failed to load genres");
        }

        const data = await response.json();

        const genreMap = {};

        (data.genres || []).forEach((genre) => {
          genreMap[genre.id] = genre.name;
        });

        setGenres(genreMap);
      } catch (err) {
        console.error("Genre error:", err);
      }
    }

    fetchGenres();
  }, []);

  // Fetch movies whenever page changes
  useEffect(() => {
    const controller = new AbortController();

    async function fetchMovies() {
      setLoading(true);
      setError("");

      try {
        if (!API_KEY) {
          throw new Error("TMDB API key is missing");
        }

        const url = new URL(`${BASE_URL}/discover/movie`);

        url.searchParams.set("api_key", API_KEY);
        url.searchParams.set("language", "en-US");

        // Full current month
        url.searchParams.set(
          "primary_release_date.gte",
          startDate
        );
        url.searchParams.set(
          "primary_release_date.lte",
          endDate
        );

        // Earliest movies first
        url.searchParams.set(
          "sort_by",
          "primary_release_date.asc"
        );

        // TMDB returns up to 20 movies per page
        url.searchParams.set("page", String(page));

        const response = await fetch(url, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Failed to fetch movies (${response.status})`
          );
        }

        const data = await response.json();

        setMovies(data.results || []);
        setTotalPages(Math.min(data.total_pages || 1, 500));
        setTotalResults(data.total_results || 0);

      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Upcoming movies error:", err);
          setError(err.message);
          setMovies([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMovies();

    return () => controller.abort();
  }, [page, startDate, endDate]);

  // Format movie release date
  function displayDate(date) {
    if (!date) return "TBA";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-US",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  }

  return (
    <section className="mb-10 mt-12">

      {/* Heading */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white">
            <span className="text-purple-400">✦</span>{" "}
            Upcoming This Month
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Movies releasing in {monthName}
          </p>
        </div>

        <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-300">
          {monthName}
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <p className="py-8 text-center text-purple-300">
          Loading movies...
        </p>
      )}

      {/* Error */}
      {error && (
        <p className="py-8 text-center text-red-400">
          {error}
        </p>
      )}

      {/* Table */}
      {!loading && !error && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#11162b]">

            <table className="w-full min-w-[650px] text-left">

              <thead className="border-b border-white/10 bg-[#191f39]">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-6 py-4">Movie</th>
                  <th className="px-6 py-4">Release Date</th>
                  <th className="px-6 py-4">Genre</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {movies.map((movie) => (
                  <React.Fragment key={movie.id}>
                    <tr
                      onClick={() =>
                        setExpandedMovie(
                          expandedMovie === movie.id ? null : movie.id
                        )
                      }
                      className="cursor-pointer border-b border-white/5 hover:bg-purple-500/10"
                    >

                    {/* Poster and title */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">

                        {movie.poster_path ? (
                          <img
                            src={`${IMAGE_URL}${movie.poster_path}`}
                            alt={movie.title}
                            className="h-14 w-10 rounded-md object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-10 items-center justify-center rounded-md bg-purple-900/40">
                            🎬
                          </div>
                        )}

                        <span className="font-semibold text-white">
                          {movie.title}
                        </span>
                      </div>
                    </td>

                    {/* Release date */}
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {displayDate(movie.release_date)}
                    </td>

                    {/* Genres */}
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {movie.genre_ids
                        ?.slice(0, 2)
                        .map((id) => genres[id])
                        .filter(Boolean)
                        .join(", ") || "N/A"}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-medium text-purple-300">
                        {movie.release_date < formatDate(new Date())
                          ? "Released"
                          : "Upcoming"}
                      </span>
                    </td>

                  </tr>
                  {expandedMovie === movie.id && (
                      <tr className="bg-[#191630]">
                        <td colSpan={4} className="px-6 py-5">
                          <h3 className="mb-2 font-bold text-purple-300">
                            Movie Overview
                          </h3>

                          <p className="text-sm text-gray-300">
                            {movie.overview || "No description available."}
                          </p>
                        </td>
                      </tr>
                    )}
                    </React.Fragment>
                ))}
              </tbody>
            </table>

            {movies.length === 0 && (
              <p className="py-8 text-center text-gray-400">
                No movies found for this month.
              </p>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-4">

              <button
                onClick={() => setPage((p) => p - 1)}
                disabled={page === 1}
                className="rounded-lg border border-purple-500/20 bg-[#191f39] px-4 py-2 text-sm text-purple-200 transition hover:bg-purple-500/20 disabled:cursor-not-allowed disabled:opacity-30"
              >
                ← Previous
              </button>

              <span className="text-sm text-gray-400">
                Page{" "}
                <strong className="text-white">{page}</strong>
                {" "}of{" "}
                <strong className="text-white">
                  {totalPages}
                </strong>
              </span>

              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= totalPages}
                className="rounded-lg border border-purple-500/20 bg-[#191f39] px-4 py-2 text-sm text-purple-200 transition hover:bg-purple-500/20 disabled:cursor-not-allowed disabled:opacity-30"
              >
                Next →
              </button>

            </div>
          )}

          {/* Total movie count */}
          <p className="mt-4 text-center text-xs text-gray-500">
            {totalResults.toLocaleString()} movies found for {monthName}
          </p>
        </>
      )}
    </section>
  );
}
