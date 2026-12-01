import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { OwnerLayout } from "./components/OwnerLayout";
import { PublicLayout } from "./components/PublicLayout";
import { RequireOwner } from "./components/RequireOwner";
import { AchievementEditorPage } from "./pages/owner/AchievementEditorPage";
import { GalleryPage } from "./pages/owner/GalleryPage";
import { ForgotPasswordPage } from "./pages/owner/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/owner/ResetPasswordPage";
import { AchievementsPage } from "./pages/owner/AchievementsPage";
import { CommentsPage } from "./pages/owner/CommentsPage";
import { DashboardPage } from "./pages/owner/DashboardPage";
import { OwnerLoginPage } from "./pages/owner/OwnerLoginPage";
import { PostEditorPage } from "./pages/owner/PostEditorPage";
import { PostsPage } from "./pages/owner/PostsPage";
import { PublicationEditorPage } from "./pages/owner/PublicationEditorPage";
import { PublicationsPage } from "./pages/owner/PublicationsPage";
import { SiteSettingsPage } from "./pages/owner/SiteSettingsPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PublicAboutPage } from "./pages/public/PublicAboutPage";
import { PublicAchievementsPage } from "./pages/public/PublicAchievementsPage";
import { PublicAchievementPage } from "./pages/public/PublicAchievementPage";
import { PublicArticlePage } from "./pages/public/PublicArticlePage";
import { PublicCreativeWorksPage } from "./pages/public/PublicCreativeWorksPage";
import { PublicCVPage } from "./pages/public/PublicCVPage";
import { PublicFeedPage } from "./pages/public/PublicFeedPage";
import { PublicGalleryPage } from "./pages/public/PublicGalleryPage";
import { PublicPublicationsPage } from "./pages/public/PublicPublicationsPage";
import { Navigate } from "react-router-dom";

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } });

const hostname = window.location.hostname;
const isAdminSubdomain = hostname.startsWith("admin.");
const isLocal = hostname === "localhost" || hostname === "127.0.0.1";

const ownerRoutes = [
  { path: "/", element: <OwnerLoginPage /> },
  { path: "/owner-login", element: <OwnerLoginPage /> },
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
  { path: "/reset-password", element: <ResetPasswordPage /> },
  {
    path: "/owner",
    element: <RequireOwner />,
    children: [
      {
        element: <OwnerLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: "posts", element: <PostsPage /> },
          { path: "posts/new", element: <PostEditorPage /> },
          { path: "posts/:id/edit", element: <PostEditorPage /> },
          { path: "publications", element: <PublicationsPage /> },
          { path: "publications/new", element: <PublicationEditorPage /> },
          { path: "publications/:id/edit", element: <PublicationEditorPage /> },
          { path: "achievements", element: <AchievementsPage /> },
          { path: "achievements/new", element: <AchievementEditorPage /> },
          { path: "achievements/:id/edit", element: <AchievementEditorPage /> },
          { path: "gallery", element: <GalleryPage /> },
          { path: "comments", element: <CommentsPage /> },
          { path: "settings", element: <SiteSettingsPage /> },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
];

const publicRoutes = [
  {
    path: "/",
    element: <PublicLayout />,
    children: [
      { index: true, element: <PublicFeedPage /> },
      { path: "about", element: <PublicAboutPage /> },
      { path: "cv", element: <PublicCVPage /> },
      { path: "research", element: <PublicPublicationsPage /> },
      { path: "creative-works", element: <PublicCreativeWorksPage /> },
      { path: "industry", element: <PublicAchievementsPage /> },
      { path: "industry/:id", element: <PublicAchievementPage /> },
      { path: "gallery", element: <PublicGalleryPage /> },
      { path: "articles/:slug", element: <PublicArticlePage /> },
      // Legacy redirects
      { path: "publications", element: <Navigate to="/research" replace /> },
      { path: "achievements", element: <Navigate to="/industry" replace /> },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
];

// On localhost: serve both public and admin routes so dev can access /owner-login
const localRoutes = [
  publicRoutes[0],
  ownerRoutes[1], // /owner-login
  ownerRoutes[2], // /forgot-password
  ownerRoutes[3], // /reset-password
  ownerRoutes[4], // /owner/*
  { path: "*", element: <NotFoundPage /> },
];

const router = createBrowserRouter(isAdminSubdomain ? ownerRoutes : isLocal ? localRoutes : publicRoutes);

export default function App() {
  return <QueryClientProvider client={queryClient}><RouterProvider router={router} /><Toaster position="top-right" toastOptions={{ duration: 3500 }} /></QueryClientProvider>;
}
