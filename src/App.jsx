import { useEffect, useState } from "react";

const TMDB_TOKEN = import.meta.env.VITE_TMDB_TOKEN;
const YOUTUBE_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

export default function App() {
  const [movies, setMovies] = useState([]);
  const [musicVideos, setMusicVideos] = useState([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openTrailer, setOpenTrailer] = useState(null); 

  useEffect(() => {
    fetchMovies();
    fetchMusicVideos();
  }, []);

  async function fetchMovies(searchTerm = "", pageNum = 1) {
    setLoading(true);
    setError("");

    const url = searchTerm
      ? `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(searchTerm)}&page=${pageNum}`
      : `https://api.themoviedb.org/3/movie/popular?page=${pageNum}`;

    try {
      console.log("ENV CHECK", import.meta.env);

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${TMDB_TOKEN}`,
          "Content-Type": "application/json;charset=utf-8",
        },
        
      });
      if (!res.ok) throw new Error(`Failed to fetch movies (${res.status})`);

      const data = await res.json();
      if (pageNum === 1) setMovies(data.results || []);
      else setMovies((prev) => [...prev, ...(data.results || [])]);
    } catch (err) {
      console.error(err);
      setError("Could not fetch movies. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  async function fetchMusicVideos(searchTerm = "top music videos") {
    try {
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=6&q=${encodeURIComponent(
          searchTerm
        )}&key=${YOUTUBE_KEY}`
      );
      const data = await res.json();
      setMusicVideos(data.items || []);
    } catch (err) {
      console.error("Error fetching music videos:", err);
    }
  }

  async function fetchTrailer(movieId) {
    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/movie/${movieId}/videos`,
        {
          headers: {
            Authorization: `Bearer ${TMDB_TOKEN}`,
            "Content-Type": "application/json;charset=utf-8",
          },
        }
      );
      const data = await res.json();
      const trailers = data.results.filter((v) => v.site === "YouTube" && v.type === "Trailer");
      if (trailers.length > 0) {
        setOpenTrailer(trailers[0].key);
      } else {
        alert("No trailer found for this movie.");
      }
    } catch (err) {
      console.error("Error fetching trailer:", err);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    fetchMovies(query, 1);
    fetchMusicVideos(query + " music");
    setPage(1);
  }

  function handleLoadMore() {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchMovies(query, nextPage);
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <h1 className="text-3xl font-bold text-center mb-6">🎬 Tahiru & 🎵 Munifa Clips</h1>

      <form onSubmit={handleSearch} className="flex justify-center mb-8">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for movies or music..."
          className="w-1/2 p-2 rounded-l-lg text-black"
        />
        <button
          type="submit"
          className="bg-blue-500 px-4 py-2 rounded-r-lg hover:bg-blue-600"
        >
          Search
        </button>
      </form>

      {loading && <p className="text-center">Loading...</p>}
      {error && <p className="text-center text-red-400">{error}</p>}

      {/* 🎬 Movies Section */}
      <h2 className="text-2xl font-semibold mt-8 mb-4 text-center">Popular Movies & Music Clips</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {movies.map((movie) => (
          <div
            key={movie.id}
            className="bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:scale-105 transition-transform"
          >
            {movie.poster_path ? (
              <img
                src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                alt={movie.title}
                className="w-full h-72 object-cover"
              />
            ) : (
              <div className="h-72 bg-gray-700 flex items-center justify-center">
                No Image
              </div>
            )}
            <div className="p-3 flex flex-col items-center">
              <h2 className="text-lg font-semibold mb-2 text-center">
                {movie.title}
              </h2>
              <p className="text-sm text-gray-400 mb-3">
                {movie.release_date?.slice(0, 4) || "Unknown Year"}
              </p>
              <button
                onClick={() => fetchTrailer(movie.id)}
                className="bg-red-500 px-3 py-1 rounded hover:bg-red-600"
              >
                ▶ WATCH
              </button>

              {/* 🎥 Inline Trailer */}
              {openTrailer && (
                <div className="mt-3 w-full">
                  <iframe
                    className="w-full h-64 rounded-lg"
                    src={`https://www.youtube.com/embed/${openTrailer}`}
                    title="Movie Trailer"
                    allowFullScreen
                  ></iframe>
                  <button
                    onClick={() => setOpenTrailer(null)}
                    className="mt-2 bg-gray-700 px-3 py-1 rounded hover:bg-gray-600"
                  >
                    ✖ Close 
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Load More Button */}
      <div className="text-center mt-6">
        <button
          onClick={handleLoadMore}
          className="bg-green-500 px-4 py-2 rounded-lg hover:bg-green-600"
        >
          Load More Movies
        </button>
      </div>

      {/* 🎵 Music Section */}
      <h2 className="text-2xl font-semibold mt-10 mb-4 text-center">Top Music Clips</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {musicVideos.map((video) => (
          <div key={video.id.videoId} className="bg-gray-800 rounded-xl overflow-hidden shadow-lg">
            <iframe
              className="w-full h-64"
              src={`https://www.youtube.com/embed/${video.id.videoId}`}
              title={video.snippet.title}
              allowFullScreen
            ></iframe>
            <div className="p-3">
              <h3 className="text-sm font-semibold">{video.snippet.title}</h3>
              <p className="text-xs text-gray-400">{video.snippet.channelTitle}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
