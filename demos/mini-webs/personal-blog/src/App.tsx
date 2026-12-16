import { BrowserRouter, Route, Routes } from "react-router-dom";
import { BlogLayout } from "@/layouts/BlogLayout";
import { AboutPage } from "@/pages/AboutPage";
import { HomePage } from "@/pages/HomePage";
import { PostPage } from "@/pages/PostPage";
import { LoginPage } from "@/pages/LoginPage";
import { RequireAuthor } from "@/components/RequireAuthor";
import { AdminPostsPage } from "@/pages/AdminPostsPage";
import { AdminEditorPage } from "@/pages/AdminEditorPage";
import { BookmarksPage } from "@/pages/BookmarksPage";

const basename = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route element={<BlogLayout />}>
          <Route index element={<HomePage />} />
          <Route path="posts/:slug" element={<PostPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route element={<RequireAuthor />}>
            <Route path="admin/posts" element={<AdminPostsPage />} />
            <Route path="admin/editor" element={<AdminEditorPage />} />
            <Route path="admin/editor/:slug" element={<AdminEditorPage />} />
          </Route>
          <Route path="bookmarks" element={<BookmarksPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
