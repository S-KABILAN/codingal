import { useState, useEffect } from "react";
import { submitQuestionAttempt } from "../api/student";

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

interface QuestionViewerProps {
  question: Question;
  studentId: number;
  onAnswerSubmit?: (answer: any, hintsUsed: number, duration: number) => void;
  onNextQuestion?: () => void;
}

export default function QuestionViewer({
  question,
  studentId,
  onAnswerSubmit,
  onNextQuestion,
}: QuestionViewerProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string[]>([]);
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [showResult, setShowResult] = useState(false);
  const [startTime] = useState(Date.now());
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset state when question changes
  useEffect(() => {
    setSelectedAnswer([]);
    setRevealedHints(0);
    setShowResult(false);
    setIsSubmitting(false);
  }, [question.id]);

  const handleAnswerSelect = (option: string) => {
    if (showResult) return;

    if (question.question_type === "mcq") {
      // For MCQ, allow single selection
      setSelectedAnswer([option]);
    }
  };

  const handleHintReveal = () => {
    if (revealedHints < question.hints.length) {
      setRevealedHints((prev) => prev + 1);
    }
  };

  const handleSubmit = async () => {
    if (selectedAnswer.length === 0 || showResult || isSubmitting) return;

    setIsSubmitting(true);
    const duration = Math.floor((Date.now() - startTime) / 1000);

    // Improved answer validation - handle both string and array comparisons
    const isAnswerCorrect = (() => {
      const correctAnswer = question.correct_answer;
      const userAnswer = selectedAnswer;

      // For MCQ questions, extract option letter from the selected option text
      if (question.question_type === "mcq" && Array.isArray(correctAnswer)) {
        // Extract letter from option text (e.g., "A) var x = 5" -> "A")
        const userAnswerStr = Array.isArray(userAnswer)
          ? userAnswer[0]
          : userAnswer;
        const userOptionLetter = userAnswerStr.match(/^([A-D])\)/)?.[1];
        return correctAnswer.includes(userOptionLetter);
      }

      // If correct answer is an array, check if user answer matches any element
      if (Array.isArray(correctAnswer)) {
        return correctAnswer.includes(userAnswer);
      }

      // If correct answer is a string, do case-insensitive comparison
      if (typeof correctAnswer === "string") {
        const userAnswerStr = Array.isArray(userAnswer)
          ? userAnswer.join("")
          : userAnswer;
        return (
          correctAnswer.toLowerCase().trim() ===
          userAnswerStr.toLowerCase().trim()
        );
      }

      // Fallback to JSON comparison
      return JSON.stringify(userAnswer) === JSON.stringify(correctAnswer);
    })();

    try {
      await submitQuestionAttempt({
        student: studentId,
        question: question.id,
        answer: selectedAnswer,
        is_correct: isAnswerCorrect,
        hints_used: revealedHints,
        duration_sec: duration,
      });

      setShowResult(true);
      onAnswerSubmit?.(selectedAnswer, revealedHints, duration);
    } catch (error) {
      console.error("Failed to submit answer:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCorrect = (() => {
    if (!showResult) return false;

    const correctAnswer = question.correct_answer;
    const userAnswer = selectedAnswer;

    // For MCQ questions, extract option letter from the selected option text
    if (question.question_type === "mcq" && Array.isArray(correctAnswer)) {
      // Extract letter from option text (e.g., "A) var x = 5" -> "A")
      const userAnswerStr = Array.isArray(userAnswer)
        ? userAnswer[0]
        : userAnswer;
      const userOptionLetter = userAnswerStr.match(/^([A-D])\)/)?.[1];
      return correctAnswer.includes(userOptionLetter);
    }

    // If correct answer is an array, check if user answer matches any element
    if (Array.isArray(correctAnswer)) {
      return correctAnswer.includes(userAnswer);
    }

    // If correct answer is a string, do case-insensitive comparison
    if (typeof correctAnswer === "string") {
      const userAnswerStr = Array.isArray(userAnswer)
        ? userAnswer.join("")
        : userAnswer;
      return (
        correctAnswer.toLowerCase().trim() ===
        userAnswerStr.toLowerCase().trim()
      );
    }

    // Fallback to JSON comparison
    return JSON.stringify(userAnswer) === JSON.stringify(correctAnswer);
  })();
  const availableHints = question.hints || [];
  const canRevealHint = revealedHints < availableHints.length && !showResult;
  const totalHintPenalty = availableHints
    .slice(0, revealedHints)
    .reduce((sum, hint) => sum + hint.penalty_points, 0);
  const potentialScore = Math.max(0, question.points - totalHintPenalty);

  const getDifficultyColor = (difficulty: number) => {
    switch (difficulty) {
      case 1:
        return "bg-green-100 text-green-800";
      case 2:
        return "bg-yellow-100 text-yellow-800";
      case 3:
        return "bg-orange-100 text-orange-800";
      case 4:
        return "bg-red-100 text-red-800";
      case 5:
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getDifficultyLabel = (difficulty: number) => {
    switch (difficulty) {
      case 1:
        return "Easy";
      case 2:
        return "Medium";
      case 3:
        return "Hard";
      case 4:
        return "Expert";
      case 5:
        return "Master";
      default:
        return "Unknown";
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      {/* Question Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold text-gray-900">
            {question.title}
          </h2>
          <div className="flex items-center space-x-2">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(
                question.difficulty
              )}`}
            >
              {getDifficultyLabel(question.difficulty)}
            </span>
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              {question.points} points
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {question.tags.map((tag, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Question Content */}
      <div className="mb-6">
        <p className="text-lg text-gray-700 leading-relaxed">
          {question.content}
        </p>
      </div>

      {/* MCQ Options */}
      {question.question_type === "mcq" && question.options && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-4">Choose your answer:</h3>
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(option)}
                disabled={showResult}
                className={`w-full text-left p-4 border-2 rounded-lg transition-all ${
                  selectedAnswer.includes(option)
                    ? showResult
                      ? isCorrect
                        ? "border-green-500 bg-green-50"
                        : "border-red-500 bg-red-50"
                      : "border-blue-500 bg-blue-50"
                    : showResult &&
                      (() => {
                        // Check if this option is correct for MCQ questions
                        if (
                          question.question_type === "mcq" &&
                          Array.isArray(question.correct_answer)
                        ) {
                          const optionLetter = option.match(/^([A-D])\)/)?.[1];
                          return question.correct_answer.includes(optionLetter);
                        }
                        return question.correct_answer.includes(option);
                      })()
                    ? "border-green-500 bg-green-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center">
                  <span className="font-medium mr-3">
                    {option.split(")")[0]})
                  </span>
                  <span>{option.split(")")[1]}</span>
                  {showResult &&
                    (() => {
                      // Check if this option is correct for MCQ questions
                      if (
                        question.question_type === "mcq" &&
                        Array.isArray(question.correct_answer)
                      ) {
                        const optionLetter = option.match(/^([A-D])\)/)?.[1];
                        return question.correct_answer.includes(optionLetter);
                      }
                      return question.correct_answer.includes(option);
                    })() && (
                      <span className="ml-auto text-green-600 font-bold">
                        ✓ Correct
                      </span>
                    )}
                  {showResult &&
                    selectedAnswer.includes(option) &&
                    !(() => {
                      // Check if this option is correct for MCQ questions
                      if (
                        question.question_type === "mcq" &&
                        Array.isArray(question.correct_answer)
                      ) {
                        const optionLetter = option.match(/^([A-D])\)/)?.[1];
                        return question.correct_answer.includes(optionLetter);
                      }
                      return question.correct_answer.includes(option);
                    })() && (
                      <span className="ml-auto text-red-600 font-bold">
                        ✗ Wrong
                      </span>
                    )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Hints Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Hints</h3>
          <span className="text-sm text-gray-500">
            {revealedHints}/{availableHints.length} revealed
          </span>
        </div>

        <div className="space-y-3 mb-4">
          {availableHints.slice(0, revealedHints).map((hint) => (
            <div
              key={hint.id}
              className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
            >
              <div className="flex items-start">
                <span className="text-yellow-600 font-bold mr-2">💡</span>
                <div>
                  <p className="text-gray-700">{hint.content}</p>
                  <p className="text-xs text-yellow-600 mt-1">
                    -{hint.penalty_points} points penalty
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {canRevealHint && (
          <button
            onClick={handleHintReveal}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
          >
            Reveal Hint ({revealedHints + 1}/{availableHints.length})
          </button>
        )}

        {!canRevealHint && availableHints.length > 0 && (
          <p className="text-sm text-gray-500">All hints revealed</p>
        )}
      </div>

      {/* Score Preview */}
      {!showResult && (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-semibold text-blue-800 mb-2">Potential Score</h4>
          <p className="text-blue-700">
            Current potential:{" "}
            <span className="font-bold">
              {potentialScore}/{question.points}
            </span>{" "}
            points
            {revealedHints > 0 && (
              <span className="text-sm text-blue-600 ml-2">
                (-{totalHintPenalty} hint penalty)
              </span>
            )}
          </p>
        </div>
      )}

      {/* Result Display */}
      {showResult && (
        <div
          className={`mb-6 p-4 border-2 rounded-lg ${
            isCorrect
              ? "border-green-500 bg-green-50"
              : "border-red-500 bg-red-50"
          }`}
        >
          <div className="flex items-center mb-2">
            <span
              className={`text-2xl mr-2 ${
                isCorrect ? "text-green-600" : "text-red-600"
              }`}
            >
              {isCorrect ? "🎉" : "❌"}
            </span>
            <h4
              className={`font-bold text-lg ${
                isCorrect ? "text-green-800" : "text-red-800"
              }`}
            >
              {isCorrect ? "Correct!" : "Incorrect"}
            </h4>
          </div>
          <p className={`${isCorrect ? "text-green-700" : "text-red-700"}`}>
            You earned <span className="font-bold">{potentialScore}</span> out
            of {question.points} points
            {revealedHints > 0 && (
              <span className="text-sm ml-2">
                ({revealedHints} hint{revealedHints > 1 ? "s" : ""} used)
              </span>
            )}
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-between">
        <div>
          {!showResult ? (
            <button
              onClick={handleSubmit}
              disabled={selectedAnswer.length === 0 || isSubmitting}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? "Submitting..." : "Submit Answer"}
            </button>
          ) : (
            <button
              onClick={onNextQuestion}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Next Question
            </button>
          )}
        </div>

        {question.attempted && (
          <div className="text-right">
            <p className="text-sm text-gray-500">Previous attempt:</p>
            <p
              className={`font-medium ${
                question.last_attempt?.is_correct
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {question.last_attempt?.points_earned}/{question.points} points
              {question.last_attempt &&
                question.last_attempt.hints_used > 0 && (
                  <span className="text-xs ml-1">
                    ({question.last_attempt.hints_used} hint
                    {question.last_attempt.hints_used > 1 ? "s" : ""})
                  </span>
                )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
