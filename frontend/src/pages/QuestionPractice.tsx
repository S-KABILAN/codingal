import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import QuestionViewer from "../components/QuestionViewer";
import { getLessonQuestions, invalidateCacheForStudent } from "../api/student";
import Navbar from "../components/Navbar";

// Define interfaces locally to avoid import issues
interface Hint {
  id: number;
  content: string;
  order_index: number;
  penalty_points: number;
}

interface Question {
  id: number;
  title: string;
  content: string;
  question_type: "mcq" | "coding" | "text";
  options: string[] | null;
  correct_answer: any;
  difficulty: number;
  points: number;
  tags: string[];
  hints: Hint[];
  attempted?: boolean;
  last_attempt?: {
    is_correct: boolean;
    hints_used: number;
    points_earned: number;
    timestamp: string;
  } | null;
}

interface LessonQuestions {
  lesson: {
    id: number;
    title: string;
    course_name: string;
  };
  questions: Question[];
}

export default function QuestionPractice() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const [lessonData, setLessonData] = useState<LessonQuestions | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const studentId = 1; // In a real app, this would come from authentication

  useEffect(() => {
    const fetchLessonQuestions = async () => {
      if (!lessonId) return;

      try {
        setLoading(true);
        const data = await getLessonQuestions(parseInt(lessonId), studentId);
        setLessonData(data);
      } catch (err) {
        setError("Failed to load questions");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchLessonQuestions();
  }, [lessonId]);

  const handleAnswerSubmit = (
    answer: any,
    hintsUsed: number,
    duration: number
  ) => {
    console.log("Answer submitted:", { answer, hintsUsed, duration });

    // Trigger recommendation refresh event
    console.log("QuestionPractice: Dispatching recommendationRefresh event");
    window.dispatchEvent(new CustomEvent("recommendationRefresh"));

    // Could update local state or refetch data here
  };

  const handleNextQuestion = () => {
    if (lessonData && currentQuestionIndex < lessonData.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleQuestionSelect = (index: number) => {
    setCurrentQuestionIndex(index);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="page-container">
          <div className="container-main">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300 rounded mb-6"></div>
              <div className="h-96 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !lessonData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="page-container">
          <div className="container-main">
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">⚠️</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Failed to Load Questions
              </h3>
              <p className="text-gray-600 mb-4">
                {error || "No questions available"}
              </p>
              <Link to="/" className="btn-primary">
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = lessonData.questions[currentQuestionIndex];
  const progress =
    ((currentQuestionIndex + 1) / lessonData.questions.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="page-container">
        <div className="container-main">
          {/* Header */}
          <div className="content-section">
            <div className="mb-6">
              <Link
                to="/"
                className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 mb-4 transition-colors"
              >
                <span>←</span>
                <span>Back to Dashboard</span>
              </Link>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900">
                    {lessonData.lesson.title}
                  </h1>
                  <p className="text-gray-600 mt-1">
                    {lessonData.lesson.course_name} • Question{" "}
                    {currentQuestionIndex + 1} of {lessonData.questions.length}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500 mb-1">Progress</div>
                  <div className="text-lg font-semibold text-gray-900">
                    {Math.round(progress)}%
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>

            {/* Question Navigation */}
            <div className="mb-6">
              <div className="flex flex-wrap gap-2">
                {lessonData.questions.map((question, index) => (
                  <button
                    key={question.id}
                    onClick={() => handleQuestionSelect(index)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      index === currentQuestionIndex
                        ? "bg-blue-500 text-white"
                        : question.attempted
                        ? question.last_attempt?.is_correct
                          ? "bg-green-100 text-green-800 border border-green-300"
                          : "bg-red-100 text-red-800 border border-red-300"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {index + 1}
                    {question.attempted && (
                      <span className="ml-1">
                        {question.last_attempt?.is_correct ? "✓" : "✗"}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Question Viewer */}
            <div className="mb-6">
              <QuestionViewer
                question={currentQuestion}
                studentId={studentId}
                onAnswerSubmit={handleAnswerSubmit}
                onNextQuestion={handleNextQuestion}
              />
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between mb-8">
              <button
                onClick={handlePreviousQuestion}
                disabled={currentQuestionIndex === 0}
                className="btn-secondary disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Previous Question
              </button>

              <div className="flex space-x-4">
                {currentQuestionIndex < lessonData.questions.length - 1 ? (
                  <button onClick={handleNextQuestion} className="btn-primary">
                    Next Question
                  </button>
                ) : (
                  <Link
                    to="/"
                    onClick={() => invalidateCacheForStudent(studentId)}
                    className="btn-success"
                  >
                    Finish Practice
                  </Link>
                )}
              </div>
            </div>

            {/* Question Stats */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Practice Summary
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-500">
                    {lessonData.questions.filter((q) => q.attempted).length}
                  </div>
                  <div className="text-sm text-gray-600">
                    Questions Attempted
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500">
                    {
                      lessonData.questions.filter(
                        (q) => q.last_attempt?.is_correct
                      ).length
                    }
                  </div>
                  <div className="text-sm text-gray-600">Correct Answers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-500">
                    {lessonData.questions
                      .filter((q) => q.last_attempt)
                      .reduce(
                        (sum, q) => sum + (q.last_attempt?.points_earned || 0),
                        0
                      )}
                  </div>
                  <div className="text-sm text-gray-600">
                    Total Points Earned
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
