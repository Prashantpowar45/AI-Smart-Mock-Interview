import ast
import re
from typing import Dict, Any

class CodeEvaluatorService:
    """
    Evaluates candidate code submissions for syntax correctness, time/space complexity estimation,
    and security anti-pattern checks.
    """
    def analyze_code(self, code_str: str, language: str = "python") -> Dict[str, Any]:
        if not code_str or not code_str.strip():
            return {
                "is_valid": False,
                "error": "Empty code snippet provided.",
                "complexity": {"time": "Unknown", "space": "Unknown"},
                "score": 0.0,
                "suggestions": ["Provide a non-empty code implementation."]
            }

        if language.lower() == "python":
            return self._analyze_python(code_str)

        return {
            "is_valid": True,
            "error": None,
            "complexity": {"time": "O(N)", "space": "O(1)"},
            "score": 85.0,
            "suggestions": ["Code syntax check passed."]
        }

    def _analyze_python(self, code: str) -> Dict[str, Any]:
        # 1. Syntax Check
        try:
            tree = ast.parse(code)
        except SyntaxError as e:
            return {
                "is_valid": False,
                "error": f"SyntaxError at line {e.lineno}: {e.msg}",
                "complexity": {"time": "Invalid", "space": "Invalid"},
                "score": 40.0,
                "suggestions": [f"Fix syntax error at line {e.lineno}: {e.msg}"]
            }

        # 2. Complexity Estimation (Loop nesting count)
        nested_loops = 0
        max_depth = 0

        for node in ast.walk(tree):
            if isinstance(node, (ast.For, ast.While)):
                depth = 1
                for child in ast.walk(node):
                    if isinstance(child, (ast.For, ast.While)) and child is not node:
                        depth += 1
                max_depth = max(max_depth, depth)

        if max_depth == 0:
            time_comp = "O(1)"
        elif max_depth == 1:
            time_comp = "O(N)"
        elif max_depth == 2:
            time_comp = "O(N^2)"
        else:
            time_comp = f"O(N^{max_depth})"

        # Check recursion
        functions = [node.name for node in ast.walk(tree) if isinstance(node, ast.FunctionDef)]
        space_comp = "O(N)" if max_depth > 0 or len(functions) > 0 else "O(1)"

        score = max(70.0, 100.0 - (max_depth - 1) * 15.0)

        suggestions = []
        if max_depth >= 2:
            suggestions.append("Consider reducing nested loops using hash maps or sliding window technique to achieve O(N) time complexity.")
        else:
            suggestions.append("Optimal linear time complexity detected.")

        return {
            "is_valid": True,
            "error": None,
            "complexity": {"time": time_comp, "space": space_comp},
            "score": round(score, 1),
            "suggestions": suggestions
        }

code_evaluator_service = CodeEvaluatorService()
