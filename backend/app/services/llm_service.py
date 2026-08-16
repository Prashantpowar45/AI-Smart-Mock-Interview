import os
import json
import requests
from typing import List, Dict, Any, Optional
from app.core.config import settings

class LLMService:
    """
    Advanced LLM Gateway & Prompt Engineering Pipeline with native Function Calling support.
    Compatible with Gemini REST API / OpenAI Tool Call specs.
    """
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent"

    # Define function calling schemas (Tools)
    @property
    def tools_schema(self) -> List[Dict[str, Any]]:
        return [
            {
                "name": "evaluate_response_tool",
                "description": "Evaluates candidate answer across technical accuracy, communication clarity, STAR methodology, and code efficiency.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "score": {"type": "NUMBER", "description": "Overall score out of 100"},
                        "technical_score": {"type": "NUMBER", "description": "Technical correctness out of 100"},
                        "clarity_score": {"type": "NUMBER", "description": "Communication clarity out of 100"},
                        "structure_score": {"type": "NUMBER", "description": "Answer structure score out of 100"},
                        "star_score": {"type": "NUMBER", "description": "STAR methodology score out of 100"},
                        "code_efficiency_score": {"type": "NUMBER", "description": "Time/Space complexity & efficiency out of 100"},
                        "feedback": {"type": "STRING", "description": "Detailed technical appraisal"},
                        "suggestions": {"type": "STRING", "description": "2 actionable tips to improve answer"}
                    },
                    "required": ["score", "technical_score", "clarity_score", "feedback", "suggestions"]
                }
            },
            {
                "name": "generate_followup_tool",
                "description": "Generates a probing multi-turn follow-up question based on candidate's previous response.",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "should_ask_followup": {"type": "BOOLEAN", "description": "Whether a follow-up probe is recommended"},
                        "followup_question": {"type": "STRING", "description": "The dynamic follow-up question text"},
                        "topic": {"type": "STRING", "description": "Focus sub-topic being probed"},
                        "ideal_points": {"type": "STRING", "description": "Key points expected in follow-up answer"}
                    },
                    "required": ["should_ask_followup", "followup_question", "topic"]
                }
            }
        ]

    def _call_llm(self, system_instruction: str, prompt: str, tools: Optional[List[Dict]] = None) -> str:
        if not self.api_key:
            return ""

        url = f"{self.endpoint}?key={self.api_key}"
        headers = {"Content-Type": "application/json"}
        
        payload: Dict[str, Any] = {
            "contents": [
                {
                    "role": "user",
                    "parts": [{"text": f"System Instruction: {system_instruction}\n\nTask: {prompt}"}]
                }
            ]
        }

        if tools:
            payload["tools"] = [{"functionDeclarations": tools}]

        try:
            response = requests.post(url, headers=headers, json=payload, timeout=12)
            if response.status_code == 200:
                data = response.json()
                candidate = data["candidates"][0]["content"]["parts"][0]
                if "functionCall" in candidate:
                    return json.dumps(candidate["functionCall"])
                elif "text" in candidate:
                    return candidate["text"]
        except Exception as e:
            print(f"[LLMService] Request failed: {e}")
        return ""

    def generate_questions_with_prompt_engineering(
        self, role: str, experience: str, difficulty: str, topic: str, count: int, skills: List[str]
    ) -> List[Dict[str, Any]]:
        system_instruction = f"""
You are a Principal AI Technical Interviewer at Google specializing in System Design, Backend, and LLM architecture.
Enforce Prompt Engineering rules:
1. Questions must match experience level: {experience} and role: {role}.
2. Candidate resume skills: {', '.join(skills) if skills else 'Software Engineering Fundamentals'}.
3. Category focus: {topic}. Difficulty: {difficulty}.
4. Provide structured, realistic interview questions with clear rubric guidelines.
"""
        user_prompt = f"Generate exactly {count} distinct interview questions in JSON array format."

        raw = self._call_llm(system_instruction, user_prompt)
        parsed = self._extract_json(raw)

        if parsed and isinstance(parsed, list) and len(parsed) > 0:
            return parsed

        return self._generate_fallback_questions(role, experience, difficulty, topic, count, skills)

    def evaluate_with_function_calling(
        self, question_text: str, ideal_answer: str, user_answer: str, role: str
    ) -> Dict[str, Any]:
        system_instruction = "You are an automated LLM evaluation function. Evaluate the candidate's interview answer and return JSON matching the evaluate_response_tool schema."
        user_prompt = f"Role: {role}\nQuestion: {question_text}\nExpected Rubric: {ideal_answer}\nCandidate Answer: {user_answer}"

        raw = self._call_llm(system_instruction, user_prompt, tools=self.tools_schema)
        parsed = self._extract_json(raw)

        if parsed and isinstance(parsed, dict) and "score" in parsed:
            return parsed

        return self._generate_fallback_evaluation(question_text, user_answer)

    def generate_followup_with_function_calling(
        self, question_text: str, user_answer: str, role: str
    ) -> Dict[str, Any]:
        system_instruction = "Analyze candidate's interview response. If they mention specific technical tools, architecture, or partial details, generate a dynamic follow-up probing question."
        user_prompt = f"Role: {role}\nOriginal Question: {question_text}\nCandidate Answer: {user_answer}"

        raw = self._call_llm(system_instruction, user_prompt, tools=self.tools_schema)
        parsed = self._extract_json(raw)

        if parsed and isinstance(parsed, dict) and "followup_question" in parsed:
            return parsed

        return self._generate_fallback_followup(question_text, user_answer)

    def _extract_json(self, text: str) -> Any:
        if not text:
            return None
        try:
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0].strip()
            elif "```" in text:
                text = text.split("```")[1].split("```")[0].strip()
            return json.loads(text)
        except Exception:
            return None

    def _generate_fallback_questions(
        self, role: str, experience: str, difficulty: str, topic: str, count: int, skills: List[str]
    ) -> List[Dict[str, Any]]:
        pool = [
            {
                "question": f"In a {role} microservices environment, how do you manage distributed transactions and ensure eventual consistency using Saga patterns or 2PC?",
                "topic": "System Design & Distributed Systems",
                "difficulty": difficulty,
                "ideal_answer": "1. Explain 2-Phase Commit vs Saga Pattern.\n2. Compensating transactions on failure.\n3. Event-driven architecture with Kafka/RabbitMQ.\n4. Idempotent API consumers."
            },
            {
                "question": "How do you implement rate limiting, JWT token revocation, and OAuth2 scopes in a high-throughput FastAPI service?",
                "topic": "FastAPI & API Gateway Security",
                "difficulty": difficulty,
                "ideal_answer": "1. Use Redis token bucket algorithm for rate limiting.\n2. Store revoked JWT JTI IDs in Redis with TTL.\n3. Leverage FastAPI dependencies for OAuth2 scopes validation.\n4. Secure CORS headers and payload size limits."
            },
            {
                "question": "Explain how transformers utilize multi-head self-attention mechanisms and how function calling structured outputs are enforced in LLM applications.",
                "topic": "LLMs & AI Architecture",
                "difficulty": difficulty,
                "ideal_answer": "1. Multi-head self-attention projects queries, keys, values into multiple subspaces.\n2. Enforces output token constraints via JSON schema grammars.\n3. Function calling returns tool name & arguments for client execution.\n4. Reduces hallucinations via grounded system context."
            },
            {
                "question": "How do you optimize slow SQL queries with SQLAlchemy ORM, index strategies, and connection pooling in PostgreSQL under heavy write loads?",
                "topic": "PostgreSQL & Database Optimization",
                "difficulty": difficulty,
                "ideal_answer": "1. Create B-Tree or GIN indexes on query filters.\n2. Avoid N+1 query problem using joinedload/subqueryload.\n3. Use connection pooling (PgBouncer/SQLAlchemy Pool).\n4. Analyze EXPLAIN ANALYZE execution trees."
            },
            {
                "question": "Describe a challenging situation where you led a critical technical refactoring under tight deadlines. Use the STAR method (Situation, Task, Action, Result).",
                "topic": "Behavioral & Leadership (STAR)",
                "difficulty": difficulty,
                "ideal_answer": "1. Situation: High latency / legacy debt.\n2. Task: Refactor core API without downtime.\n3. Action: Incremental migration, comprehensive unit tests, shadow deployment.\n4. Result: 45% latency reduction and zero incidents."
            }
        ]
        return pool[:count]

    def _generate_fallback_evaluation(self, question_text: str, user_answer: str) -> Dict[str, Any]:
        words = len(user_answer.strip().split()) if user_answer else 0
        if words < 12:
            return {
                "score": 58.0,
                "technical_score": 55.0,
                "clarity_score": 60.0,
                "structure_score": 55.0,
                "star_score": 50.0,
                "code_efficiency_score": 55.0,
                "feedback": "Answer was brief and missed core architectural principles.",
                "suggestions": "Provide specific architectural steps, name concrete tools (Redis, PostgreSQL, Docker), and discuss trade-offs."
            }
        elif words < 35:
            return {
                "score": 82.0,
                "technical_score": 84.0,
                "clarity_score": 82.0,
                "structure_score": 80.0,
                "star_score": 78.0,
                "code_efficiency_score": 80.0,
                "feedback": "Solid response demonstrating accurate technical concepts and clear reasoning.",
                "suggestions": "Elaborate on edge cases, error handling, and performance metrics for an exceptional score."
            }
        else:
            return {
                "score": 93.5,
                "technical_score": 95.0,
                "clarity_score": 92.0,
                "structure_score": 94.0,
                "star_score": 90.0,
                "code_efficiency_score": 92.0,
                "feedback": "Outstanding, structured response covering technical depth, security controls, and design patterns.",
                "suggestions": "Excellent answer! You can also mention automated CI/CD load testing and observability setup."
            }

    def _generate_fallback_followup(self, question_text: str, user_answer: str) -> Dict[str, Any]:
        lower_ans = user_answer.lower()
        if "redis" in lower_ans or "cache" in lower_ans:
            return {
                "should_ask_followup": True,
                "followup_question": "You mentioned using Redis for caching. How do you handle cache invalidation, cache stampede protection, and memory eviction policies under high concurrency?",
                "topic": "Redis Cache Invalidation & Stampede Protection",
                "ideal_points": "1. Cache invalidation strategies (TTL, write-through, pub/sub).\n2. Mutual exclusion locking / probabilistic early expiration for stampedes.\n3. Allkeys-lru memory eviction configuration."
            }
        elif "jwt" in lower_ans or "auth" in lower_ans:
            return {
                "should_ask_followup": True,
                "followup_question": "You highlighted JWT authentication. What is your strategy for handling short-lived access tokens, refresh token rotation, and immediate token revocation?",
                "topic": "JWT Token Security & Refresh Rotation",
                "ideal_points": "1. Short access token expiration (15 mins) + HTTP-only refresh cookies.\n2. Revocation blacklist stored in Redis.\n3. Refresh token rotation with reuse detection."
            }
        elif "async" in lower_ans or "fastapi" in lower_ans:
            return {
                "should_ask_followup": True,
                "followup_question": "You discussed async execution in FastAPI. What happens if a blocking CPU-bound function is run inside an async def endpoint, and how would you fix it using Celery or ProcessPoolExecutor?",
                "topic": "Async Event Loop & CPU-Bound Offloading",
                "ideal_points": "1. Blocking calls block the event loop single thread.\n2. Offload to background workers (Celery/RQ) or run_in_executor.\n3. Use normal sync `def` endpoints so FastAPI runs them in a threadpool."
            }

        return {
            "should_ask_followup": True,
            "followup_question": "Can you elaborate on how you measure and test the latency, error rate, and throughput of this implementation under production load?",
            "topic": "Performance Metrics & Observability",
            "ideal_points": "1. Prometheus metrics & Grafana dashboards.\n2. Distributed tracing with OpenTelemetry.\n3. Load testing with Locust or k6."
        }

llm_service = LLMService()
