import { useState } from "react";
import { parse } from "@babel/parser";
import traverse from "@babel/traverse";
import * as t from "@babel/types";

interface AnalysisIssue {
  type: string;
  line: number;
  message: string;
  suggestion: string;
  severity: "error" | "warning" | "info";
}

export default function CodeAnalyzer() {
  const [code, setCode] = useState(`// Try analyzing this JavaScript code
function calculateSum(arr) {
  let sum = 0;
  for (let i = 0; i <= arr.length; i++) {
    sum += arr[i];
  }
  return sum;
}

var unusedVar = "I'm not used";
let x = 5;
console.log(x);

function greet(name) {
  console.log("Hello " + name);
}`);
  const [issues, setIssues] = useState<AnalysisIssue[]>([]);
  const [analyzing, setAnalyzing] = useState(false);

  const analyzeCode = async () => {
    setAnalyzing(true);
    try {
      // Add a small delay to simulate async analysis
      await new Promise((resolve) => setTimeout(resolve, 100));
      const analysisIssues = analyzeJavaScript(code);
      setIssues(analysisIssues);
    } catch {
      setIssues([
        {
          type: "parse_error",
          line: 1,
          message: "Failed to analyze JavaScript code",
          suggestion: "Check for basic syntax issues",
          severity: "error",
        },
      ]);
    } finally {
      setAnalyzing(false);
    }
  };

  const analyzeJavaScript = (code: string): AnalysisIssue[] => {
    const issues: AnalysisIssue[] = [];

    try {
      // Parse JavaScript code into AST
      const ast = parse(code, {
        sourceType: "module",
        allowImportExportEverywhere: true,
        allowReturnOutsideFunction: true,
        plugins: ["jsx", "typescript"],
      });

      console.log("AST parsed successfully");

      // Track variable declarations and usages
      const declaredVariables = new Map<
        string,
        { line: number; used: boolean }
      >();
      const functionBlocks = new Map<string, string>(); // For duplicate block detection

      // Walk the AST
      traverse(ast, {
        // Rule 1: Unused Variables
        VariableDeclarator(path) {
          if (t.isIdentifier(path.node.id)) {
            const varName = path.node.id.name;
            const line = path.node.loc?.start.line || 1;
            declaredVariables.set(varName, { line, used: false });
          }
        },

        Identifier(path) {
          const varName = path.node.name;
          if (declaredVariables.has(varName)) {
            // Check if this identifier is NOT part of a declaration
            const isDeclaration =
              path.isVariableDeclarator() ||
              (path.parent && t.isVariableDeclarator(path.parent));
            if (!isDeclaration) {
              declaredVariables.get(varName)!.used = true;
            }
          }
        },

        // Rule 2: Off-by-one errors in loops
        ForStatement(path) {
          const test = path.node.test;
          if (t.isBinaryExpression(test)) {
            const { operator, right } = test;

            // Check for i <= arr.length pattern
            if (
              operator === "<=" &&
              t.isMemberExpression(right) &&
              t.isIdentifier(right.property) &&
              right.property.name === "length"
            ) {
              const line = path.node.loc?.start.line || 1;
              issues.push({
                type: "potential_off_by_one",
                line,
                message:
                  "Potential off-by-one error: using <= with array.length",
                suggestion:
                  "Consider using < instead of <= when iterating over arrays (arrays are 0-indexed)",
                severity: "warning",
              });
            }
          }
        },

        // Rule 3: Missing return statements
        FunctionDeclaration(path) {
          const funcName = path.node.id?.name || "anonymous";
          const body = path.node.body;

          if (t.isBlockStatement(body)) {
            const hasReturn = body.body.some((stmt) =>
              t.isReturnStatement(stmt)
            );
            const hasConsoleLog = body.body.some(
              (stmt) =>
                t.isExpressionStatement(stmt) &&
                t.isCallExpression(stmt.expression) &&
                t.isMemberExpression(stmt.expression.callee) &&
                t.isIdentifier(stmt.expression.callee.object) &&
                stmt.expression.callee.object.name === "console"
            );

            // Only flag if function doesn't have return and doesn't seem to be a void function
            if (!hasReturn && !hasConsoleLog && body.body.length > 0) {
              const line = path.node.loc?.start.line || 1;
              issues.push({
                type: "missing_return",
                line,
                message: `Function '${funcName}' may be missing a return statement`,
                suggestion:
                  "Add a return statement or verify this function should not return a value",
                severity: "warning",
              });
            }
          }
        },

        // Rule 4: Duplicate blocks (basic structural duplication)
        BlockStatement(path) {
          if (
            path.parent &&
            !t.isFunctionDeclaration(path.parent) &&
            !t.isFunctionExpression(path.parent)
          ) {
            const blockContent = path.node.body
              .map((stmt) => {
                if (t.isExpressionStatement(stmt)) {
                  return stmt.expression.type;
                } else if (t.isVariableDeclaration(stmt)) {
                  return stmt.type;
                } else if (t.isReturnStatement(stmt)) {
                  return stmt.type;
                }
                return stmt.type;
              })
              .join(",");

            if (functionBlocks.has(blockContent)) {
              const line = path.node.loc?.start.line || 1;
              issues.push({
                type: "duplicate_blocks",
                line,
                message: "Duplicate code block detected",
                suggestion:
                  "Consider extracting this repeated code into a reusable function",
                severity: "info",
              });
            } else {
              functionBlocks.set(blockContent, "seen");
            }
          }
        },
      });

      // Check for unused variables
      declaredVariables.forEach(({ line, used }, varName) => {
        if (!used && varName.length > 1) {
          issues.push({
            type: "unused_variable",
            line,
            message: `Variable '${varName}' is declared but never used`,
            suggestion: "Remove the unused variable or use it in your code",
            severity: "info",
          });
        }
      });
    } catch {
      // Handle parsing errors
      issues.push({
        type: "parse_error",
        line: 1,
        message: "Failed to parse JavaScript code",
        suggestion: "Check for syntax errors in your code",
        severity: "error",
      });
    }

    return issues;
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "error":
        return "text-red-600 bg-red-50 border-red-200";
      case "warning":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "info":
        return "text-blue-600 bg-blue-50 border-blue-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "error":
        return "❌";
      case "warning":
        return "⚠️";
      case "info":
        return "ℹ️";
      default:
        return "•";
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-2xl font-semibold mb-6 text-gray-900">
        JavaScript Code Analyzer
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Code Input */}
        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-900">
            Your Code
          </h3>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-96 p-4 border border-gray-300 rounded-lg font-mono text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Paste your JavaScript code here..."
          />
          <button
            onClick={analyzeCode}
            disabled={analyzing}
            className="mt-4 btn-primary disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {analyzing ? "Analyzing..." : "Analyze Code"}
          </button>
        </div>

        {/* Analysis Results */}
        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-900">
            Analysis Results ({issues.length})
          </h3>

          <div className="h-96 overflow-y-auto border border-gray-300 rounded-lg p-4 bg-gray-50">
            {issues.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <p className="text-lg">No issues found! 🎉</p>
                <p className="text-sm mt-2">Your code looks good.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {issues.map((issue, index) => (
                  <div
                    key={index}
                    className={`p-3 border rounded-lg ${getSeverityColor(
                      issue.severity
                    )}`}
                  >
                    <div className="flex items-start space-x-2">
                      <span className="text-lg">
                        {getSeverityIcon(issue.severity)}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-sm uppercase tracking-wide">
                            {issue.type.replace("_", " ")}
                          </span>
                          <span className="text-xs opacity-75">
                            Line {issue.line}
                          </span>
                        </div>
                        <p className="text-sm mb-2">{issue.message}</p>
                        <p className="text-xs opacity-80 italic">
                          💡 {issue.suggestion}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 text-sm text-gray-600">
        <h4 className="font-semibold mb-2">Analysis Rules (AST-based):</h4>
        <ul className="list-disc list-inside space-y-1">
          <li>
            <strong>Unused Variables:</strong> Detects declared variables that
            are never used (using AST traversal)
          </li>
          <li>
            <strong>Off-by-one Errors:</strong> Identifies potential array bound
            issues in loops (checks for &lt;= with array.length)
          </li>
          <li>
            <strong>Missing Returns:</strong> Suggests return statements for
            functions that may need them (analyzes function bodies)
          </li>
          <li>
            <strong>Duplicate Blocks:</strong> Detects structurally similar code
            blocks that could be refactored
          </li>
        </ul>
      </div>
    </div>
  );
}
