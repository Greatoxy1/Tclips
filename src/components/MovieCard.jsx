import React, { useEffect, useState } from "react";
import YouTube from "react-youtube";
import { motion } from "framer-motion";
import { fetchFromTMDB } from "./src/api.js";

export default function MovieCard({ movie, onMusicFound }) {
  const [trailerId, setTrailerId] = useState(null);
  const [musicId, setMusicId] = useState(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    async function loadMedia() {
      try {
        // 🎞 Fetch trailer
        const data = await fetchFromTMDB(`/movie/${movie.id}/videos`);
        const trailer = data.results.find(
          (v) => v.site === "YouTube" && v.type === "Trailer"
        );
        if (trailer) setTrailerId(trailer.key);

        // 🎵 Fetch soundtrack
        const ytRes = await fetch(
          `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
            movie.title + " soundtrack"
          )}&maxResults=1&type=video&key=${import.meta.env.VITE_YOUTUBE_KEY}`
        );
        const ytData = await ytRes.json();
        if (ytData.items?.length > 0) {
          const vid = ytData.items[0].id.videoId;
          setMusicId(vid);
          onMusicFound(vid);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadMedia();
  }, [movie.id, movie.title, onMusicFound]);

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="relative overflow-hidden rounded-2xl shadow-lg bg-neutral-900"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {!hovered ? (
        <img
          src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
          alt={movie.title}
          className="w-full h-full object-cover"
        />
      ) : (
        trailerId && (
          <YouTube
            videoId={trailerId}
            opts={{
              width: "100%",
              height: "200",
              playerVars: { autoplay: 1, mute: 1 },
            }}
          />
        )
      )}

      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black via-transparent">
        <h3 className="text-lg font-semibold">{movie.title}</h3>
        <p className="text-sm opacity-80">⭐ {movie.vote_average}</p>
      </div>
    </motion.div>
  );
}
