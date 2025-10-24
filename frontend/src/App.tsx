import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import CourseDetails from "./pages/CourseDetails";
import QuestionPractice from "./pages/QuestionPractice";
import CodeAnalyzer from "./components/CodeAnalyzer";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/course/:courseId" element={<CourseDetails />} />
        <Route
          path="/lesson/:lessonId/practice"
          element={<QuestionPractice />}
        />
        <Route
          path="/code-analyzer"
          element={
            <div className="min-h-screen bg-gray-50">
              <nav className="bg-white border-b border-gray-200 shadow-sm">
                <div className="container-main">
                  <div className="flex justify-between items-center py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gray-800 rounded-md flex items-center justify-center">
                        <span className="text-white text-sm font-bold">AC</span>
                      </div>
                      <div>
                        <h1 className="text-lg font-semibold text-gray-900">
                          Codingal
                        </h1>
                        <p className="text-xs text-gray-500">Code Analyzer</p>
                      </div>
                    </div>
                    <a
                      href="/"
                      className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 transition-colors font-medium"
                    >
                      <span>←</span>
                      <span>Back to Dashboard</span>
                    </a>
                  </div>
                </div>
              </nav>
              <div className="page-container">
                <div className="container-main">
                  <div className="content-section">
                    <CodeAnalyzer />
                  </div>
                </div>
              </div>
            </div>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
