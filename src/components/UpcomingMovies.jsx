
import React from "react";

// Temporary data — replace with TMDB API later
const upcomingMovies = [
  {
    id: 1,
    title: "Example Movie One",
    release_date: "2026-12-08",
    genre: "Action",
    poster_path: null,
  },
  {
    id: 2,
    title: "Example Movie Two",
    release_date: "2026-12-15",
    genre: "Sci-Fi",
    poster_path: null,
  },
  {
    id: 3,
    title: "Example Movie Three",
    release_date: "2026-12-22",
    genre: "Drama",
    poster_path: null,
  },
];

export default function UpcomingTable() {
  const monthName = new Date().toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <section className="mt-12 mb-10">

      {/* Section heading */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-white">
            <span className="text-purple-400">✦</span>{" "}
            Upcoming This Month
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Movies arriving in {monthName}
          </p>
        </div>

        <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-sm text-purple-300">
          {monthName}
        </span>
      </div>

      {/* Table container */}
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
            {upcomingMovies.map((movie) => (
              <tr
                key={movie.id}
                className="border-b border-white/5 transition-colors hover:bg-purple-500/10"
              >

                {/* Movie title and poster */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    {movie.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                        alt={movie.title}
                        className="h-14 w-10 rounded-md object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-10 items-center justify-center rounded-md bg-purple-900/40 text-xs text-purple-200">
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
                  {movie.release_date}
                </td>

                {/* Genre */}
                <td className="px-6 py-4 text-sm text-gray-300">
                  {movie.genre}
                </td>

                {/* Release status */}
                <td className="px-6 py-4">
                  <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-medium text-purple-300">
                    Upcoming
                  </span>
                </td>

              </tr>
            ))}
          </tbody>
        </table>

      </div>
    </section>
  );
}
