import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getLessons } from "../api/student";
import Navbar from "../components/Navbar";

interface Lesson {
  id: number;
  title: string;
  tags: string[];
  order_index: number;
  course: number;
  attempted?: boolean; // Added to track if lesson has been attempted
}

export default function CourseDetails() {
  const { courseId } = useParams<{ courseId: string }>();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const studentId = 1; // In a real app, this would come from authentication

  useEffect(() => {
    const fetchLessons = async () => {
      if (!courseId) return;

      try {
        setLoading(true);
        const data = await getLessons(parseInt(courseId), studentId);
        // Sort lessons by order_index
        data.sort((a: Lesson, b: Lesson) => a.order_index - b.order_index);
        setLessons(data);
      } catch (err) {
        setError("Failed to load lessons");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchLessons();
  }, [courseId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Navbar />
        <div className="page-container">
          <div className="container-main">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300 rounded mb-6"></div>
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Navbar />
        <div className="page-container">
          <div className="container-main">
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">⚠️</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Failed to Load Course
              </h3>
              <p className="text-gray-600 mb-4">{error}</p>
              <Link to="/" className="btn-primary">
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Navbar />
      <div className="page-container">
        <div className="container-main">
          <div className="content-section">
            <div className="mb-6">
              <Link
                to="/"
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 mb-4 transition-colors"
              >
                <span>←</span>
                <span>Back to Dashboard</span>
              </Link>
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800">
                    Course Details
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Explore lessons and track your progress
                  </p>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <span>📚</span>
                  <span>{lessons.length} Lessons</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="p-6">
                <h2 className="text-2xl font-semibold mb-6 text-gray-800">
                  Lessons ({lessons.length})
                </h2>

                {lessons.length === 0 ? (
                  <p className="text-gray-600 text-center py-8">
                    No lessons available for this course.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {lessons.map((lesson) => {
                      // Check if lesson is completed (has any question attempts)
                      const isCompleted = lesson.attempted || false;

                      return (
                        <div
                          key={lesson.id}
                          className={`border rounded-lg p-4 hover:shadow-md transition-shadow ${
                            isCompleted
                              ? "border-green-300 bg-green-50"
                              : "border-gray-200"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div
                                className={`flex-shrink-0 w-8 h-8 text-white rounded-full flex items-center justify-center font-semibold ${
                                  isCompleted ? "bg-green-600" : "bg-blue-600"
                                }`}
                              >
                                {isCompleted ? "✓" : lesson.order_index}
                              </div>
                              <div>
                                <div className="flex items-center space-x-2">
                                  <h3 className="text-lg font-medium text-gray-900">
                                    {lesson.title}
                                  </h3>
                                  {isCompleted && (
                                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                                      Completed
                                    </span>
                                  )}
                                </div>
                                <div className="flex flex-wrap gap-2 mt-2">
                                  {lesson.tags.map((tag, tagIndex) => (
                                    <span
                                      key={tagIndex}
                                      className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="flex space-x-2">
                              <button
                                className={`px-3 py-1 text-sm rounded ${
                                  isCompleted
                                    ? "bg-green-600 text-white hover:bg-green-700"
                                    : "bg-blue-600 text-white hover:bg-blue-700"
                                }`}
                              >
                                {isCompleted ? "Review Lesson" : "Start Lesson"}
                              </button>
                              <Link
                                to={`/lesson/${lesson.id}/practice`}
                                className="px-3 py-1 bg-purple-600 text-white text-sm rounded hover:bg-purple-700 inline-block text-center"
                              >
                                Practice Questions
                              </Link>
                              <Link
                                to="/code-analyzer"
                                className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 inline-block text-center"
                              >
                                Code Practice
                              </Link>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
