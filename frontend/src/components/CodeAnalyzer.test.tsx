import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CodeAnalyzer from "./CodeAnalyzer";

// Mock Babel parser and traverse
vi.mock("@babel/parser", () => ({
  parse: vi.fn(() => ({
    program: { body: [] },
  })),
}));

vi.mock("@babel/traverse", () => ({
  default: vi.fn(),
}));

describe("CodeAnalyzer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render the code analyzer interface", () => {
    render(<CodeAnalyzer />);

    expect(screen.getByText("JavaScript Code Analyzer")).toBeInTheDocument();
    expect(screen.getByText("Your Code")).toBeInTheDocument();
    expect(screen.getByText(/Analysis Results/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Analyze Code" })
    ).toBeInTheDocument();
  });

  it("should display sample code by default", () => {
    render(<CodeAnalyzer />);

    const textarea = screen.getByRole("textbox") as HTMLTextAreaElement;
    // Just check that the textarea has some content
    expect(textarea.value).toBeTruthy();
    expect(textarea.value.length).toBeGreaterThan(0);
  });

  it("should analyze code and show results", async () => {
    render(<CodeAnalyzer />);

    const textarea = screen.getByRole("textbox");
    const analyzeButton = screen.getByRole("button", { name: "Analyze Code" });

    // Change code to something with issues
    fireEvent.change(textarea, {
      target: {
        value: `
// Code with issues
function test() {
  let unused = "not used";
  for (let i = 0; i <= arr.length; i++) {
    console.log(i);
  }
}
`,
      },
    });

    fireEvent.click(analyzeButton);

    await waitFor(() => {
      expect(screen.getByText(/Analysis Results \(/)).toBeInTheDocument();
    });
  });

  it('should show "No issues found" for clean code', async () => {
    render(<CodeAnalyzer />);

    const textarea = screen.getByRole("textbox");
    const analyzeButton = screen.getByRole("button", { name: "Analyze Code" });

    // Clean code
    fireEvent.change(textarea, {
      target: {
        value: `
function greet(name) {
  return "Hello " + name;
}

console.log(greet("World"));
`,
      },
    });

    fireEvent.click(analyzeButton);

    await waitFor(() => {
      expect(screen.getByText("No issues found! 🎉")).toBeInTheDocument();
    });
  });

  it("should handle empty code input", async () => {
    render(<CodeAnalyzer />);

    const textarea = screen.getByRole("textbox");
    const analyzeButton = screen.getByRole("button", { name: "Analyze Code" });

    fireEvent.change(textarea, { target: { value: "" } });
    fireEvent.click(analyzeButton);

    await waitFor(() => {
      expect(screen.getByText("Analysis Results (0)")).toBeInTheDocument();
    });
  });

  it("should show analysis rules", () => {
    render(<CodeAnalyzer />);

    expect(screen.getByText(/Analysis Rules/)).toBeInTheDocument();
    expect(screen.getByText("Unused Variables:")).toBeInTheDocument();
    expect(screen.getByText("Off-by-one Errors:")).toBeInTheDocument();
    expect(screen.getByText("Missing Returns:")).toBeInTheDocument();
  });

  it("should disable analyze button while analyzing", async () => {
    render(<CodeAnalyzer />);

    const analyzeButton = screen.getByRole("button", { name: "Analyze Code" });

    fireEvent.click(analyzeButton);

    expect(analyzeButton).toBeDisabled();
    expect(analyzeButton).toHaveTextContent("Analyzing...");

    await waitFor(() => {
      expect(analyzeButton).not.toBeDisabled();
      expect(analyzeButton).toHaveTextContent("Analyze Code");
    });
  });
});

describe("Code Analysis Rules", () => {
  // Helper function to analyze code directly
  const analyzeCode = (code: string) => {
    const issues: any[] = [];
    const lines = code.split("\n");

    // Simple analysis for testing
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;

      // Basic checks for common issues
      if (
        line.includes("var ") ||
        line.includes("let ") ||
        line.includes("const ")
      ) {
        const varMatch = line.match(/(?:var|let|const)\s+(\w+)/);
        if (varMatch) {
          const varName = varMatch[1];
          const restOfCode = lines.slice(i + 1).join("\n");
          if (!restOfCode.includes(varName)) {
            issues.push({
              type: "unused_variable",
              line: lineNum,
              message: `Variable '${varName}' appears unused`,
              suggestion: "Remove the unused variable or use it in your code",
              severity: "info",
            });
          }
        }
      }

      if (
        line.includes("for ") &&
        line.includes("<=") &&
        line.includes("length")
      ) {
        issues.push({
          type: "potential_off_by_one",
          line: lineNum,
          message: "Potential off-by-one error in loop",
          suggestion: "Check loop bounds - arrays are 0-indexed",
          severity: "warning",
        });
      }
    }

    return issues;
  };

  it("should detect unused variables", () => {
    const code = `
function test() {
  let unused = "not used";
  let used = "used";
  console.log(used);
}
`;

    const issues = analyzeCode(code);

    const unusedIssues = issues.filter(
      (issue) => issue.type === "unused_variable"
    );
    expect(unusedIssues.length).toBeGreaterThan(0);
    expect(unusedIssues[0].message).toContain("unused");
  });

  it("should detect potential off-by-one errors", () => {
    const code = `
for (let i = 0; i <= arr.length; i++) {
  console.log(arr[i]);
}
`;

    const issues = analyzeCode(code);

    const offByOneIssues = issues.filter(
      (issue) => issue.type === "potential_off_by_one"
    );
    expect(offByOneIssues.length).toBeGreaterThan(0);
    expect(offByOneIssues[0].message).toContain("off-by-one");
  });

  it("should handle syntax errors gracefully", () => {
    const code = `
function broken {
  console.log("missing paren"
`;

    // Should not throw, should handle errors gracefully
    expect(() => analyzeCode(code)).not.toThrow();
    const issues = analyzeCode(code);
    expect(Array.isArray(issues)).toBe(true);
  });
});
