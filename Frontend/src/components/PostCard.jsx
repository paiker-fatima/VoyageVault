import { Link, useNavigate } from "react-router-dom";
import Card from "../ui-components/Card";
import Icon from "../ui-components/Icon";
import { useAuth } from "../hooks/useAuth";
import Btn from "../ui-components/Btn";
import axiosInstance from "../api/axiosInstance";

export default function PostCard({ post, setPosts }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleEditPost = (event) => {
    event.preventDefault();
    event.stopPropagation();
    navigate(`/edit/${post._id}`, { state: { post } });
  };

  const handleDeletePost = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const isDeleteConfirmed = window.confirm(
      "Are you sure you want to delete this post? This action cannot be undone.",
    );
    if (isDeleteConfirmed) {
      await axiosInstance.delete(`/posts/${post._id}`);
      setPosts((prevPosts) => prevPosts.filter((p) => p._id !== post._id));
    }
  };
  const handleLikePost = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate("/auth");
      return;
    }

    try {
      const { data } = await axiosInstance.post(`/posts/${post._id}/like`);
      setPosts((prev) => prev.map((p) => (p._id === post._id ? data.post : p)));
    } catch (err) {
      console.error(err);
    }
  };
  const handleSavePost = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      navigate("/auth");
      return;
    }

    try {
      const { data } = await axiosInstance.post(`/posts/${post._id}/save`);
      setPosts((prev) => prev.map((p) => (p._id === post._id ? data.post : p)));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Card
      key={post._id}
      className="group overflow-hidden transition hover:-translate-y-1 hover:shadow-lg"
    >
      <Link to={`/posts/${post._id}`} className="block">
        {post.coverImage && (
          <img
            src={post.coverImage}
            alt={post.title}
            className="h-52 w-full object-cover transition duration-300 group-hover:scale-105"
          />
        )}
        <div className="space-y-4 p-5">
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-stone-900">
              {post.title}
            </h3>
            <p className="text-sm text-stone-500">
              by {post.author?.username || "Unknown"}
            </p>
          </div>
          <p className="text-sm leading-6 text-stone-600 max-h-20 overflow-hidden">
            {post.body?.slice(0, 140)}
            {post.body?.length > 140 ? "..." : ""}
          </p>
          <div className="flex flex-wrap gap-2">
            {post.destinations?.slice(0, 3).map((destination, i) => (
              <span
                key={i}
                className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-600"
              >
                📍 {destination.name}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {post.tags?.slice(0, 4).map((tag, i) => (
              <span
                key={i}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs text-stone-500"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </Link>

      <div className="flex flex-wrap p-3 items-center justify-between text-sm text-stone-500">
        <div className="flex justify-between items-center">
          <div>
            <Btn variant="outline" size="md" onClick={handleLikePost}>
              {post.likes?.includes(user?._id) && <Icon.LikeFilled />}
              {!post.likes?.includes(user?._id) && <Icon.Like />}{" "}
              {post.likes?.length || 0}
            </Btn>
          </div>
          <div className="">
            <Btn variant="outline" size="md" onClick={handleSavePost}>
              {post.savedBy?.includes(user?._id) && <Icon.SaveFilled />}
              {!post.savedBy?.includes(user?._id) && <Icon.Save />}{" "}
              {post.savedBy?.length || 0}{" "}
            </Btn>
          </div>
          <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          {post.author?._id === user?._id && (
            <>
              <div className="">
                <Btn variant="outline" size="lg" onClick={handleEditPost}>
                  <Icon.Edit />
                </Btn>
              </div>
              <div className="">
                <Btn variant="outline" size="lg" onClick={handleDeletePost}>
                  <Icon.Trash />
                </Btn>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
