import "./App.css";
import { Route, Routes } from "react-router-dom";
import Register from "./pages/Register";
import Home from "./pages/Home";
import PrivateRoute from "./components/PrivateRoute";
import AuthenticatedLayout from "./components/AuthenticatedLayout";
import CreatePost from "./pages/CreatePost";
import PostDetail from "./pages/PostDetail";
import EditPost from "./pages/EditPost";
import PostsPage from "./pages/PostsPage";
import Chats from "./pages/Chats";

function App() {
  return (
    <Routes>
      <Route path="/auth" element={<Register />} />
      <Route element={<AuthenticatedLayout />}>
        <Route index element={<Home />} />
        <Route path="home" element={<Home />} />
        <Route path="posts/:id" element={<PostDetail />} />

        <Route
          path="add-post"
          element={
            <PrivateRoute>
              <CreatePost />
            </PrivateRoute>
          }
        />
        <Route
          path="edit/:id"
          element={
            <PrivateRoute>
              <EditPost />
            </PrivateRoute>
          }
        />
        <Route
          path="my-posts"
          element={
            <PrivateRoute>
              <PostsPage pageType="mine" />
            </PrivateRoute>
          }
        />
        <Route
          path="liked-posts"
          element={
            <PrivateRoute>
              <PostsPage pageType="liked" />
            </PrivateRoute>
          }
        />
        <Route
          path="saved-posts"
          element={
            <PrivateRoute>
              <PostsPage pageType="saved" />
            </PrivateRoute>
          }
        />
        <Route
          path="chats"
          element={
            <PrivateRoute>
              <Chats />
            </PrivateRoute>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;
