import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import Card from "../ui-components/Card";
import Btn from "../ui-components/Btn";
import SectionHeader from "../ui-components/SectionHeader";
import PostCard from "../components/PostCard";
import PostFilters from "../components/PostFilters";

function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    q: "",
    sort: "newest",
    fromDate: "",
    toDate: "",
  });

  useEffect(() => {
    fetchPosts();
  }, [filters]);

  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axiosInstance.get("/posts", {
        params: filters,
      });
      setPosts(data);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to fetch posts",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (updatedFilters) => {
    setFilters((prev) => ({ ...prev, ...updatedFilters }));
  };

  if (loading) return <p>Loading posts...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div className="min-h-screen bg-slate-50 text-stone-900">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 space-y-8">
        <Card className="overflow-hidden bg-gradient-to-r from-orange-50 via-white to-slate-50 p-6">
          <div className="md:flex md:items-center md:justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-orange-500">
                VoyageVault
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
                Travel memories, shared beautifully.
              </h1>
              <p className="text-stone-600">
                Explore recent trips, save inspirations, and uncover destination
                stories from around the world.
              </p>
            </div>
            <Link to="/add-post">
              <Btn>Share your trip</Btn>
            </Link>
          </div>
        </Card>

        <div className="space-y-6">
          <SectionHeader
            title="Recent adventures"
            action={
              <Link to="/add-post">
                <Btn variant="ghost">Create new post</Btn>
              </Link>
            }
          />

          <PostFilters
            q={filters.q}
            sort={filters.sort}
            fromDate={filters.fromDate}
            toDate={filters.toDate}
            onFilterChange={handleFilterChange}
          />

          {posts.length === 0 ? (
            <Card className="p-10 text-center">
              <p className="text-xl font-semibold text-stone-900">
                No posts yet.
              </p>
              <p className="mt-2 text-stone-500">
                Be the first traveler to share your story.
              </p>
            </Card>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} setPosts={setPosts} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Home;
