import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { AppLayout } from "@/layouts/AppLayout"
import { RepoLayout } from "@/layouts/RepoLayout"
import { UserLayout } from "@/layouts/UserLayout"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { RepoIssuesPage } from "@/pages/RepoIssuesPage"
import { RepoReadmePage } from "@/pages/RepoReadmePage"
import { SearchPage } from "@/pages/SearchPage"
import { UserOverviewPage } from "@/pages/UserOverviewPage"
import { UserReposPage } from "@/pages/UserReposPage"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/search" replace />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/users/:username" element={<UserLayout />}>
            <Route index element={<UserOverviewPage />} />
            <Route path="repos" element={<UserReposPage />} />
          </Route>
          <Route path="/repos/:owner/:repo" element={<RepoLayout />}>
            <Route index element={<RepoReadmePage />} />
            <Route path="issues" element={<RepoIssuesPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
