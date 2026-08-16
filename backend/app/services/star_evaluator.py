import re
from typing import Dict, Any

class STAREvaluatorService:
    """
    Evaluates candidate behavioral interview responses specifically against the 4 core pillars
    of the STAR Method: Situation, Task, Action, and Result.
    """
    def evaluate_star_framework(self, response_text: str) -> Dict[str, Any]:
        if not response_text or len(response_text.strip().split()) < 8:
            return {
                "overall_star_score": 45.0,
                "components": {
                    "situation": {"present": False, "score": 40.0, "feedback": "Situation setup was too brief."},
                    "task": {"present": False, "score": 40.0, "feedback": "Task responsibilities were not clearly defined."},
                    "action": {"present": False, "score": 50.0, "feedback": "Action steps lacked specific tool detail."},
                    "result": {"present": False, "score": 40.0, "feedback": "Result lacked quantifiable metrics."}
                },
                "key_takeaway": "Structure response into clear Situation, Task, Action, and Measurable Result sections."
            }

        text = response_text.lower()
        
        # 1. Situation check (Keywords: background, context, project, company, challenge, when I was)
        situation_words = ["when", "project", "company", "client", "team", "challenge", "situation", "background", "problem"]
        sit_score = 90.0 if any(w in text for w in situation_words) else 65.0

        # 2. Task check (Keywords: task, responsible, objective, goal, assigned, needed to)
        task_words = ["task", "responsible", "goal", "objective", "needed", "assigned", "required", "role"]
        task_score = 90.0 if any(w in text for w in task_words) else 65.0

        # 3. Action check (Keywords: I built, I implemented, I refactored, I designed, I used)
        action_words = ["i built", "i implemented", "i designed", "i created", "i refactored", "i integrated", "used", "wrote", "developed"]
        act_score = 95.0 if any(w in text for w in action_words) else 70.0

        # 4. Result check (Keywords: metrics, %, percent, reduced, increased, outcome, resulting in, improved)
        result_words = ["result", "outcome", "reduced", "increased", "improved", "%", "percent", "saved", "achieved", "latency"]
        res_score = 95.0 if any(w in text for w in result_words) else 60.0

        overall = round((sit_score + task_score + act_score + res_score) / 4.0, 1)

        takeaways = []
        if res_score < 80.0:
            takeaways.append("Include quantifiable numbers in Result (e.g., 'reduced API latency by 35%').")
        if act_score < 80.0:
            takeaways.append("Emphasize personal contributions using first-person verbs ('I designed', 'I refactored').")
        if not takeaways:
            takeaways.append("Excellent alignment with the STAR behavioral methodology!")

        return {
            "overall_star_score": overall,
            "components": {
                "situation": {"present": sit_score >= 80.0, "score": sit_score, "feedback": "Context established."},
                "task": {"present": task_score >= 80.0, "score": task_score, "feedback": "Goal defined."},
                "action": {"present": act_score >= 80.0, "score": act_score, "feedback": "Technical actions outlined."},
                "result": {"present": res_score >= 80.0, "score": res_score, "feedback": "Outcome & metrics stated."}
            },
            "key_takeaway": " ".join(takeaways)
        }

star_evaluator_service = STAREvaluatorService()
