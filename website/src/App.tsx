import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Loading from "./components/Loading";
import NotFound from "./pages/NotFound";
import Home from "./pages/Home";
import ReaderPage from "./pages/ReaderPage";
import TutorialsPage from "./pages/TutorialsPage";
import TrainingPage from "./pages/TrainingPage";
import LiveDemoPage from "./pages/LiveDemoPage";
import AssessmentsPage from "./pages/AssessmentsPage";
import LibraryPage from "./pages/LibraryPage";

// 3D scenes are heavy — load them only when their route is visited.
const GamePage = lazy(() => import("./pages/GamePage"));

export default function App(): JSX.Element {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/read/:docId" element={<ReaderPage />} />
        <Route path="/tutorials" element={<TutorialsPage />} />
        <Route path="/training" element={<TrainingPage />} />
        <Route path="/live-demo" element={<LiveDemoPage />} />
        <Route
          path="/game"
          element={
            <Suspense fallback={<Loading label="Loading the Widget Workshop…" />}>
              <GamePage />
            </Suspense>
          }
        />
        <Route path="/assessments" element={<AssessmentsPage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
