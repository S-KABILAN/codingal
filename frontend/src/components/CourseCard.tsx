import { Link } from "react-router-dom";

interface CourseOverview {
  course_id: number;
  course_name: string;
  progress: number;
  last_activity: string | null;
  next_up: string | null;
}

interface CourseCardProps {
  course: CourseOverview;
}

export default function CourseCard({ course }: CourseCardProps) {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "No activity yet";
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const progressPercentage = Math.round(course.progress * 100);

  // Get course icon based on course name
  const getCourseIcon = (courseName: string) => {
    if (courseName.toLowerCase().includes("python")) return "🐍";
    if (courseName.toLowerCase().includes("javascript")) return "📜";
    if (courseName.toLowerCase().includes("web")) return "🌐";
    if (courseName.toLowerCase().includes("data")) return "📊";
    if (courseName.toLowerCase().includes("machine")) return "🤖";
    return "📚";
  };

  const cardContent = (
    <div className="group bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-all duration-200 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <span className="text-gray-600 text-lg">
                {getCourseIcon(course.course_name)}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">
                {course.course_name}
              </h3>
              <p className="text-sm text-gray-500">Course</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">
              {progressPercentage}%
            </div>
            <div className="text-xs text-gray-500">Complete</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span className="font-medium">Progress</span>
            <span className="text-gray-500">{progressPercentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                progressPercentage >= 80
                  ? "bg-green-500"
                  : progressPercentage >= 60
                  ? "bg-blue-500"
                  : progressPercentage >= 40
                  ? "bg-yellow-500"
                  : "bg-gray-400"
              }`}
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Next Up */}
        <div className="mb-4">
          <div className="flex items-start space-x-3">
            <div className="w-6 h-6 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
              <span className="text-gray-600 text-xs">→</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700 mb-1">Next Up</p>
              <p className="text-sm text-gray-600">
                {course.next_up || "Course completed"}
              </p>
            </div>
          </div>
        </div>

        {/* Last Activity */}
        <div className="mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
              <span className="text-gray-600 text-xs">⏰</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700">Last Activity</p>
              <p className="text-sm text-gray-600">
                {formatDate(course.last_activity)}
              </p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span>Continue Learning</span>
          </div>
          <div className="flex items-center space-x-2 text-blue-600 font-medium group-hover:text-blue-700 transition-colors">
            <span className="text-sm">View Details</span>
            <span className="transform group-hover:translate-x-1 transition-transform text-sm">
              →
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  // If course_id is provided, make it a link
  if (course.course_id) {
    return <Link to={`/course/${course.course_id}`}>{cardContent}</Link>;
  }

  return cardContent;
}
