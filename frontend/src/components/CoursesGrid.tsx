import { useEffect, useState } from "react";
import { getStudentOverview } from "../api/student";
import CourseCard from "./CourseCard";

interface CourseOverview {
  course_id: number;
  course_name: string;
  progress: number;
  last_activity: string | null;
  next_up: string | null;
}

interface CoursesGridProps {
  studentId: number;
}

export default function CoursesGrid({ studentId }: CoursesGridProps) {
  const [courses, setCourses] = useState<CourseOverview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getStudentOverview(studentId);
      setCourses(data);
    } catch (err) {
      setError("Failed to load courses");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchCoursesWithMountCheck = async () => {
      try {
        if (!isMounted) return;
        setLoading(true);
        setError(null);
        const data = await getStudentOverview(studentId);
        if (isMounted) {
          setCourses(data);
        }
      } catch (err) {
        if (isMounted) {
          setError("Failed to load courses");
          console.error(err);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchCoursesWithMountCheck();

    // Listen for course progress refresh events
    const handleRefresh = () => {
      if (isMounted) {
        fetchCourses();
      }
    };

    window.addEventListener("recommendationRefresh", handleRefresh);

    return () => {
      isMounted = false;
      window.removeEventListener("recommendationRefresh", handleRefresh);
    };
  }, [studentId]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-pulse"
          >
            <div className="bg-gradient-to-r from-gray-300 to-gray-400 h-32"></div>
            <div className="p-6 space-y-4">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-full"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              <div className="h-8 bg-gray-200 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">⚠️</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          Failed to Load Courses
        </h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <button onClick={fetchCourses} className="btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">📚</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">
          No Courses Available
        </h3>
        <p className="text-gray-600">
          Start your learning journey by enrolling in courses.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {courses.map((course, index) => (
        <div
          key={course.course_id || index}
          className="animate-fade-in"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <CourseCard course={course} />
        </div>
      ))}
    </div>
  );
}
