import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import ArchitecturePage from "./pages/ArchitecturePage";
import AssistantPage from "./pages/AssistantPage";
import DashboardPage from "./pages/DashboardPage";
import DocumentDetailsPage from "./pages/DocumentDetailsPage";
import DocumentLibraryPage from "./pages/DocumentLibraryPage";
import EvaluationPage from "./pages/EvaluationPage";
import FuturePage from "./pages/FuturePage";
import LoginPage from "./pages/LoginPage";
import ProcessingPage from "./pages/ProcessingPage";
import SearchPage from "./pages/SearchPage";
import SignupPage from "./pages/SignupPage";
import TechnicalDocsPage from "./pages/TechnicalDocsPage";
import UploadPage from "./pages/UploadPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="upload" element={<UploadPage />} />
          <Route path="library" element={<DocumentLibraryPage />} />
          <Route path="library/:id" element={<DocumentDetailsPage />} />
          <Route path="processing" element={<ProcessingPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="evaluation" element={<EvaluationPage />} />
          <Route path="architecture" element={<ArchitecturePage />} />
          <Route path="docs" element={<TechnicalDocsPage />} />
          <Route path="future" element={<FuturePage />} />
        </Route>
      </Route>
    </Routes>
  );
}
