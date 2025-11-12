import csv
import os
from dataclasses import dataclass, asdict
from typing import List

from flask import Flask, jsonify, request


DATA_DIR = os.environ.get("IP_DATA_DIR", os.path.join(os.path.dirname(__file__), "data"))
IP_FILE_NAME = os.environ.get("IP_FILE_NAME", "ip_addresses.csv")
IP_FILE_PATH = os.path.join(DATA_DIR, IP_FILE_NAME)
MAX_TASKS = int(os.environ.get("MAX_TASKS", "100"))


@dataclass
class Task:
    id: int
    name: str
    description: str


@dataclass
class Proxy:
    ipAddress: str
    port: str
    username: str
    password: str
    used: bool
    provider: str


def _load_proxies_from_csv() -> List[Proxy]:
    proxies: List[Proxy] = []
    if not os.path.exists(IP_FILE_PATH):
        raise FileNotFoundError(
            f"Unable to find IP list at {IP_FILE_PATH}. "
            "Place the file there or set IP_DATA_DIR/IP_FILE_NAME environment variables."
        )
    with open(IP_FILE_PATH, newline="", encoding="utf-8") as csvfile:
        reader = csv.DictReader(csvfile)
        for row in reader:
            proxies.append(
                Proxy(
                    ipAddress=row["ipAddress"].strip(),
                    port=row["port"].strip(),
                    username=row["username"].strip(),
                    password=row["password"].strip(),
                    used=row.get("used", "false").strip().lower() == "true",
                    provider=row.get("provider", "").strip(),
                )
            )
    return proxies


def _generate_tasks() -> List[Task]:
    tasks: List[Task] = []
    for idx in range(1, MAX_TASKS + 1):
        tasks.append(
            Task(
                id=idx,
                name=f"Task {idx}",
                description=f"Placeholder description for Task {idx}. Customize this list as needed.",
            )
        )
    return tasks


class DataRepositoryFactory:
    """Singleton factory that lazily materializes task/proxy data."""

    _instance: "DataRepositoryFactory | None" = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self) -> None:
        if getattr(self, "_initialized", False):
            return
        self._tasks = _generate_tasks()
        self._proxies = _load_proxies_from_csv()
        self._initialized = True

    def tasks(self) -> List[Task]:
        return self._tasks

    def proxies(self) -> List[Proxy]:
        return self._proxies

    def reload_proxies(self) -> List[Proxy]:
        self._proxies = _load_proxies_from_csv()
        return self._proxies


def create_app() -> Flask:
    app = Flask(
        __name__,
        static_folder=os.path.join(os.path.dirname(__file__), "static"),
        template_folder=os.path.join(os.path.dirname(__file__), "templates"),
    )

    repository = DataRepositoryFactory()

    @app.get("/api/tasks")
    def get_tasks():
        return jsonify([asdict(task) for task in repository.tasks()])

    @app.get("/api/proxies")
    def get_proxies():
        return jsonify([asdict(proxy) for proxy in repository.proxies()])

    @app.post("/api/deploy")
    def deploy():
        payload = request.get_json(force=True, silent=True) or {}
        assignments = payload.get("assignments", [])
        if not isinstance(assignments, list) or not assignments:
            return jsonify({"error": "Assignments payload is missing or malformed."}), 400

        seen_tasks = set()
        seen_proxies = set()
        normalized_assignments = []

        for entry in assignments:
            task_id = entry.get("taskId")
            proxy_id = entry.get("proxyId")
            if task_id is None or proxy_id is None:
                return jsonify({"error": "Each assignment must include taskId and proxyId."}), 400
            if task_id in seen_tasks:
                return jsonify({"error": f"Task {task_id} assigned more than once."}), 400
            if proxy_id in seen_proxies:
                return jsonify({"error": f"Proxy {proxy_id} assigned more than once."}), 400
            seen_tasks.add(task_id)
            seen_proxies.add(proxy_id)
            normalized_assignments.append({"taskId": task_id, "proxyId": proxy_id})

        # NOTE: Insert real deployment logic here. For now we just echo back.
        return jsonify(
            {
                "status": "scheduled",
                "count": len(normalized_assignments),
                "assignments": normalized_assignments,
            }
        )

    @app.get("/")
    def index():
        return app.send_static_file("index.html")

    return app


app = create_app()


