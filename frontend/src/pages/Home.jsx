import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/axios.js";
import FilterBar from "../components/FilterBar.jsx";
import VideoCard from "../components/VideoCard.jsx";
import Loader from "../components/Loader.jsx";
import "./Home.css";

const Home = () => {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") || "";
  const category = params.get("category") || "All";

  const [categories, setCategories] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Categories come from the API so newly used ones show up as filter buttons.
  useEffect(() => {
    api
      .get("/videos/categories")
      .then(({ data }) => setCategories(data.categories))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    api
      .get("/videos", { params: { search: search || undefined, category } })
      .then(({ data }) => {
        if (!ignore) setVideos(data.videos);
      })
      .catch((err) => {
        if (!ignore) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [search, category]);

  const selectCategory = (cat) => {
    const next = new URLSearchParams(params);
    if (cat === "All") next.delete("category");
    else next.set("category", cat);
    setParams(next);
  };

  return (
    <div className="home">
      <FilterBar categories={categories} active={category} onSelect={selectCategory} />

      {search && (
        <p className="search-summary">
          Results for <strong>&ldquo;{search}&rdquo;</strong>
          {category !== "All" && <> in {category}</>} &middot;{" "}
          <Link to="/">Clear search</Link>
        </p>
      )}

      {loading && <Loader />}

      {!loading && error && (
        <div className="page-center">
          <h2>Could not load videos</h2>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && videos.length === 0 && (
        <div className="page-center">
          <h2>No videos found</h2>
          <p>
            {search
              ? "Try a different search term or category."
              : "Nothing in this category yet. Upload one from your channel!"}
          </p>
        </div>
      )}

      {!loading && !error && videos.length > 0 && (
        <div className="video-grid">
          {videos.map((video) => (
            <VideoCard key={video._id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
