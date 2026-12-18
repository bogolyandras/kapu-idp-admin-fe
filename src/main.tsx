import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import { AuthProvider } from "./auth/AuthProvider";
import { RequireAuth } from "./auth/RequireAuth";
import { configProblem } from "./config";
import { Layout } from "./components/Layout";
import { UsersPage } from "./pages/UsersPage";
import { UserDetailPage } from "./pages/UserDetailPage";
import { ResourcesPage } from "./pages/ResourcesPage";

function App() {
  if (configProblem) return <main className="center error">{configProblem}</main>;
  return (
    <BrowserRouter>
      <AuthProvider>
        <RequireAuth>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<UsersPage />} />
              <Route path="callback" element={<UsersPage />} />
              <Route path="users/:id" element={<UserDetailPage />} />
              <Route path="resources" element={<ResourcesPage />} />
              <Route path="*" element={<p>Not found.</p>} />
            </Route>
          </Routes>
        </RequireAuth>
      </AuthProvider>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
