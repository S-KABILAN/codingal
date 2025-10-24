const BASE_URL = "http://54.235.61.181:8000/api";

// Simple cache to prevent excessive API calls during navigation
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 0; // Disable cache completely for testing dynamic updates

// Cache invalidation function
export function clearCache(): void {
  cache.clear();
}

export function invalidateCacheForStudent(studentId: number): void {
  const keysToDelete = [];
  for (const [key] of cache) {
    if (
      key.includes(`"studentId":${studentId}`) ||
      key.includes(`{"studentId":${studentId}}`)
    ) {
      keysToDelete.push(key);
    }
  }
  keysToDelete.forEach((key) => cache.delete(key));

  // Add a small delay to prevent immediate API calls after cache invalidation
  // This gives the navigation time to complete before components fetch new data
  setTimeout(() => {
    // Mark cache as needing refresh by setting a flag
    sessionStorage.setItem(
      `cache_invalidated_${studentId}`,
      Date.now().toString()
    );
  }, 100);
}

function getCacheKey(endpoint: string, params?: any): string {
  return `${endpoint}_${JSON.stringify(params || {})}`;
}

function getCachedData(key: string): any | null {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  if (cached) {
    cache.delete(key);
  }
  return null;
}

function setCachedData(key: string, data: any): void {
  cache.set(key, { data, timestamp: Date.now() });
}

// Types
export interface Hint {
  id: number;
  content: string;
  order_index: number;
  penalty_points: number;
}

export interface Question {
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

export interface LessonQuestions {
  lesson: {
    id: number;
    title: string;
    course_name: string;
  };
  questions: Question[];
}

export interface QuestionAttempt {
  id: number;
  question: number;
  question_title: string;
  question_type: string;
  answer: any;
  is_correct: boolean;
  hints_used: number;
  points_earned: number;
  timestamp: string;
}

// Force refresh recommendation (bypass cache)
export async function getStudentRecommendationFresh(studentId: number) {
  const cacheKey = getCacheKey("student_recommendation", { studentId });

  // Remove from cache to force fresh fetch
  cache.delete(cacheKey);

  const res = await fetch(`${BASE_URL}/students/${studentId}/recommendation/`);
  if (!res.ok) throw new Error("Failed to fetch recommendation");
  const data = await res.json();

  setCachedData(cacheKey, data);
  return data;
}

// Get student recommendation
export async function getStudentRecommendation(studentId: number) {
  const cacheKey = getCacheKey("student_recommendation", { studentId });

  // Check if cache was recently invalidated
  const invalidatedAt = sessionStorage.getItem(
    `cache_invalidated_${studentId}`
  );
  if (invalidatedAt) {
    // Clear the invalidation flag and force fresh fetch
    sessionStorage.removeItem(`cache_invalidated_${studentId}`);
  } else {
    const cached = getCachedData(cacheKey);
    if (cached) return cached;
  }

  const res = await fetch(`${BASE_URL}/students/${studentId}/recommendation/`);
  if (!res.ok) throw new Error("Failed to fetch recommendation");
  const data = await res.json();

  setCachedData(cacheKey, data);
  return data;
}

// Get student overview
export async function getStudentOverview(studentId: number) {
  const cacheKey = getCacheKey("student_overview", { studentId });

  // Check if cache was recently invalidated
  const invalidatedAt = sessionStorage.getItem(
    `cache_invalidated_${studentId}`
  );
  if (invalidatedAt) {
    // Clear the invalidation flag and force fresh fetch
    sessionStorage.removeItem(`cache_invalidated_${studentId}`);
  } else {
    const cached = getCachedData(cacheKey);
    if (cached) return cached;
  }

  const res = await fetch(`${BASE_URL}/students/${studentId}/overview/`);
  if (!res.ok) throw new Error("Failed to fetch overview");
  const data = await res.json();

  setCachedData(cacheKey, data);
  return data;
}

// Get courses and lessons (for local development)
export async function getCourses() {
  const res = await fetch(`${BASE_URL}/courses/`);
  if (!res.ok) throw new Error("Failed to fetch courses");
  return res.json();
}

// Get lessons for a course
export async function getLessons(courseId: number, studentId?: number) {
  const url = studentId
    ? `${BASE_URL}/lessons/?course=${courseId}&student=${studentId}`
    : `${BASE_URL}/lessons/?course=${courseId}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch lessons");
  return res.json();
}

// Get questions for a lesson with student progress
export async function getLessonQuestions(lessonId: number, studentId?: number) {
  const url = studentId
    ? `${BASE_URL}/lessons/${lessonId}/questions/?student=${studentId}`
    : `${BASE_URL}/lessons/${lessonId}/questions/`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch lesson questions");
  return res.json();
}

// Get all questions (optionally filtered by lesson)
export async function getQuestions(lessonId?: number) {
  const url = lessonId
    ? `${BASE_URL}/questions/?lesson=${lessonId}`
    : `${BASE_URL}/questions/`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to fetch questions");
  return res.json();
}

// Get a specific question
export async function getQuestion(questionId: number) {
  const res = await fetch(`${BASE_URL}/questions/${questionId}/`);
  if (!res.ok) throw new Error("Failed to fetch question");
  return res.json();
}

// Submit a question attempt
export async function submitQuestionAttempt(data: {
  student: number;
  question: number;
  answer: any;
  is_correct: boolean;
  hints_used: number;
  duration_sec: number;
}) {
  const res = await fetch(`${BASE_URL}/question-attempts/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to submit question attempt");

  // Invalidate cache for this student since progress has changed
  invalidateCacheForStudent(data.student);

  return res.json();
}

// Get student's question attempts
export async function getStudentQuestionAttempts(studentId: number) {
  const res = await fetch(
    `${BASE_URL}/students/${studentId}/question-attempts/`
  );
  if (!res.ok) throw new Error("Failed to fetch question attempts");
  return res.json();
}
