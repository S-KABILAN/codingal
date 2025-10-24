import { useEffect, useState } from "react";
import {
  getStudentRecommendation,
  getStudentRecommendationFresh,
} from "../api/student";

interface Recommendation {
  recommendation: string | null;
  confidence: number;
  reason_features: Record<string, any>;
  alternatives: any[];
}

export default function RecommendationPanel({
  studentId,
  refreshTrigger,
}: {
  studentId: number;
  refreshTrigger?: number;
}) {
  const [data, setData] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchRecommendation = async (forceRefresh = false) => {
    try {
      if (forceRefresh) {
        setRefreshing(true);
      }

      const result = forceRefresh
        ? await getStudentRecommendationFresh(studentId)
        : await getStudentRecommendation(studentId);

      setData(result);
    } catch (error) {
      console.error("Failed to fetch recommendation:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchRecommendationWithMountCheck = async () => {
      try {
        // Use fresh data when refreshTrigger changes, otherwise use cached data
        const isRefresh = refreshTrigger && refreshTrigger > 0;

        console.log("RecommendationPanel: Fetching recommendation", {
          studentId,
          refreshTrigger,
          isRefresh,
        });

        if (isRefresh) {
          setRefreshing(true);
        }

        const result = isRefresh
          ? await getStudentRecommendationFresh(studentId)
          : await getStudentRecommendation(studentId);

        console.log("RecommendationPanel: Received data", {
          recommendation: result.recommendation,
          confidence: result.confidence,
          features: result.reason_features,
        });

        if (isMounted) {
          setData(result);
        }
      } catch (error) {
        console.error("Failed to fetch recommendation:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    fetchRecommendationWithMountCheck();

    return () => {
      isMounted = false;
    };
  }, [studentId, refreshTrigger]); // Add refreshTrigger as dependency

  if (loading)
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="h-4 bg-gray-200 rounded mb-2"></div>
          <div className="h-4 bg-gray-200 rounded mb-4"></div>
          <div className="h-3 bg-gray-200 rounded"></div>
        </div>
      </div>
    );

  if (!data)
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-xl">⚠️</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Failed to Load Recommendation
          </h3>
          <p className="text-gray-600">Unable to fetch AI recommendations</p>
        </div>
      </div>
    );

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          AI Recommendations
        </h2>
        <div className="flex items-center space-x-3">
          {refreshing ? (
            <div className="flex items-center text-sm text-blue-600">
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-2"></div>
              Updating...
            </div>
          ) : (
            <>
              <button
                onClick={() => fetchRecommendation(true)}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                disabled={refreshing}
              >
                Refresh
              </button>
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-500">AI Powered</span>
            </>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">
            Recommended Next Lesson
          </h3>
          <p className="text-lg text-blue-600 font-medium">
            {data.recommendation || "No recommendation available"}
          </p>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Confidence</h3>
          <div className="flex items-center space-x-3">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${data.confidence * 100}%` }}
              ></div>
            </div>
            <span className="text-sm font-medium text-gray-700">
              {(data.confidence * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900 mb-2">
            Why this recommendation?
          </h3>
          <p className="text-gray-600 text-sm">
            Based on your learning patterns and progress
          </p>
        </div>

        {data.alternatives.length > 0 && (
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">
              Alternative Options
            </h3>
            <ul className="space-y-2">
              {data.alternatives.map((alt, idx) => (
                <li
                  key={idx}
                  className="text-sm text-gray-600 flex justify-between items-center py-1"
                >
                  <span>{alt.lesson}</span>
                  <span className="text-gray-500 font-medium">
                    {(alt.confidence * 100).toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <details className="mt-6">
          <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800 font-medium transition-colors">
            Technical Details
          </summary>
          <div className="mt-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="text-xs font-mono space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="font-semibold text-gray-600">
                    Confidence:
                  </span>
                  <span className="ml-2 text-gray-800">
                    {(data.confidence * 100).toFixed(1)}%
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-gray-600">
                    Recommendation:
                  </span>
                  <span className="ml-2 text-gray-800">
                    {data.recommendation}
                  </span>
                </div>
              </div>

              {data.reason_features &&
                Object.keys(data.reason_features).length > 0 && (
                  <div className="mt-3">
                    <div className="font-semibold text-gray-600 mb-2">
                      Analysis Features:
                    </div>
                    <div className="grid grid-cols-1 gap-1 text-xs">
                      {Object.entries(data.reason_features).map(
                        ([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="text-gray-600 capitalize">
                              {key.replace(/_/g, " ")}:
                            </span>
                            <span className="text-gray-800 font-mono">
                              {typeof value === "number"
                                ? value.toFixed(3)
                                : String(value)}
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

              <div className="mt-3 pt-2 border-t border-gray-300">
                <div className="text-gray-500 text-xs">
                  <strong>Algorithm:</strong> Multi-factor analysis with
                  weighted scoring
                  <br />
                  <strong>Factors:</strong> Performance, Progress, Difficulty,
                  Hint Usage, Time Patterns
                </div>
              </div>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}
