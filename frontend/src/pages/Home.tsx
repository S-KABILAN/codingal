import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import CoursesGrid from "../components/CoursesGrid";
import RecommendationPanel from "../components/RecommendationPanel";

export default function Home() {
  const studentId = 1; // In a real app, this would come from authentication
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    // Listen for recommendation refresh events
    const handleRefresh = () => {
      console.log(
        "Home: Received recommendationRefresh event, updating trigger"
      );
      setRefreshTrigger((prev) => prev + 1);
    };

    window.addEventListener("recommendationRefresh", handleRefresh);

    return () => {
      window.removeEventListener("recommendationRefresh", handleRefresh);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section */}
      <div className="bg-white border-b border-gray-200">
        <div className="container-main">
          <div className="py-12">
            <div className="max-w-3xl">
              <h1 className="text-3xl font-bold text-gray-900 mb-4 animate-fade-in">
                Learning Dashboard
              </h1>
              <p className="text-lg text-gray-600 mb-6 animate-fade-in">
                Track your progress and continue your learning journey
              </p>
              <div className="flex flex-wrap gap-3 text-sm">
                <div className="flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded-full">
                  <span className="text-gray-600">5 Courses</span>
                </div>
                <div className="flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded-full">
                  <span className="text-gray-600">AI Recommendations</span>
                </div>
                <div className="flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded-full">
                  <span className="text-gray-600">Progress Tracking</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="page-container">
        <div className="container-main">
          {/* AI Recommendation - Main Feature */}
          <section className="content-section-xl animate-slide-in">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  AI Recommendations
                </h2>
                <p className="text-gray-600">
                  Get personalized recommendations based on your learning
                  patterns
                </p>
              </div>
            </div>
            <RecommendationPanel
              studentId={studentId}
              refreshTrigger={refreshTrigger}
            />
          </section>

          {/* Courses Overview */}
          <section className="content-section-xl animate-slide-in">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  My Courses
                </h2>
                <p className="text-gray-600">
                  Continue your learning journey and track your progress
                </p>
              </div>
            </div>
            <CoursesGrid studentId={studentId} />
          </section>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200">
        <div className="container-main">
          <div className="py-6 text-center">
            <p className="text-gray-500 text-sm">
              © 2024 Codingal. Professional Learning Platform.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
