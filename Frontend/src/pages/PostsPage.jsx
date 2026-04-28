import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import Card from "../ui-components/Card";
import SectionHeader from "../ui-components/SectionHeader";
import PostCard from "../components/PostCard";
import PostFilters from "../components/PostFilters";

const pageConfig = {
  mine: {
    title: "My posts",
    subtitle: "Travel stories you created.",
    endpoint: "/posts/mine",
    emptyTitle: "You haven't shared a trip yet.",
    emptySubtitle: "Add a new post and your memories will appear here.",
  },
  liked: {
    title: "Liked posts",
    subtitle: "Travel stories you saved as favorites.",
    endpoint: "/posts/liked",
    emptyTitle: "No liked posts yet.",
    emptySubtitle: "Like a post to see it here later.",
  },
  saved: {
    title: "Saved posts",
    subtitle: "Saved trips for later.",
    endpoint: "/posts/saved",
    emptyTitle: "No saved posts yet.",
    emptySubtitle: "Save posts from the feed and return anytime.",
  },
};

function PostsPage({ pageType }) {
  const config = pageConfig[pageType] || pageConfig.mine;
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
    const fetchPosts = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await axiosInstance.get(config.endpoint, {
          params: filters,
        });
        setPosts(data);
      } catch (err) {
        setError(
          err.response?.data?.message || err.message || "Unable to load posts",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [config.endpoint, filters]);

  const handleFilterChange = (updatedFilters) => {
    setFilters((prev) => ({ ...prev, ...updatedFilters }));
  };

  if (loading)
    return (
      <p className="px-4 py-10 text-center text-stone-500">Loading posts...</p>
    );
  if (error)
    return (
      <p className="px-4 py-10 text-center text-red-500">Error: {error}</p>
    );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 space-y-8">
      <Card className="overflow-hidden bg-gradient-to-r from-orange-50 via-white to-slate-50 p-6">
        <div className="space-y-3">
          <h1 className="text-2xl font-semibold text-stone-900 sm:text-3xl">
            {config.title}
          </h1>
          <p className="text-stone-600">{config.subtitle}</p>
        </div>
      </Card>

      <PostFilters
        q={filters.q}
        sort={filters.sort}
        fromDate={filters.fromDate}
        toDate={filters.toDate}
        onFilterChange={handleFilterChange}
      />

      <SectionHeader title={config.title} action={null} />

      {posts.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-xl font-semibold text-stone-900">
            {config.emptyTitle}
          </p>
          <p className="mt-2 text-stone-500">{config.emptySubtitle}</p>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} setPosts={setPosts} />
          ))}
        </div>
      )}
    </div>
  );
}

export default PostsPage;
