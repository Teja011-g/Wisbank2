import json
import statistics
import time
import urllib.error
import urllib.parse
import urllib.request

BASE_URL = "http://localhost:8000"
REPEAT_COUNT = 10


def request_json(method, path, token=None, body=None):
    url = BASE_URL + path
    data = None

    headers = {
        "Accept": "application/json",
    }

    if body is not None:
        data = json.dumps(body).encode("utf-8")
        headers["Content-Type"] = "application/json"

    if token:
        headers["Authorization"] = f"Bearer {token}"

    req = urllib.request.Request(url, data=data, method=method, headers=headers)

    start = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            raw = response.read().decode("utf-8")
            elapsed_ms = (time.perf_counter() - start) * 1000
            backend_ms = response.headers.get("X-Process-Time-ms")
            parsed = json.loads(raw) if raw else None
            return {
                "ok": True,
                "status": response.status,
                "elapsed_ms": elapsed_ms,
                "backend_ms": float(backend_ms) if backend_ms else None,
                "data": parsed,
            }
    except urllib.error.HTTPError as error:
        raw = error.read().decode("utf-8")
        elapsed_ms = (time.perf_counter() - start) * 1000
        try:
            parsed = json.loads(raw) if raw else raw
        except Exception:
            parsed = raw
        return {
            "ok": False,
            "status": error.code,
            "elapsed_ms": elapsed_ms,
            "backend_ms": None,
            "data": parsed,
        }


def login():
    login_id = input("Login ID / username / bank ID: ").strip()
    password = input("Password: ").strip()

    result = request_json("POST", "/auth/login", body={"login_id": login_id, "password": password})

    if not result["ok"]:
        print("Login failed:")
        print(json.dumps(result["data"], indent=2))
        raise SystemExit(1)

    token = result["data"]["access_token"]
    user = result["data"]["user"]

    print(f"\nLogged in as: {user.get('name')} | {user.get('role')} | branch={user.get('branch_code')}")
    return token, user


def endpoint_count(data):
    if isinstance(data, list):
        return len(data)
    if isinstance(data, dict):
        if isinstance(data.get("items"), list):
            return len(data["items"])
        if "total" in data:
            return data.get("total")
    return "-"


def benchmark_endpoint(label, method, path, token):
    timings = []
    backend_timings = []
    last_result = None

    for _ in range(REPEAT_COUNT):
        result = request_json(method, path, token=token)
        last_result = result

        if not result["ok"]:
            print(f"\n{label}")
            print(f"  {method} {path}")
            print(f"  Failed: HTTP {result['status']}")
            print(f"  Response: {json.dumps(result['data'], indent=2)}")
            return

        timings.append(result["elapsed_ms"])
        if result["backend_ms"] is not None:
            backend_timings.append(result["backend_ms"])

    avg_total = statistics.mean(timings)
    min_total = min(timings)
    max_total = max(timings)
    avg_backend = statistics.mean(backend_timings) if backend_timings else None

    print(f"\n{label}")
    print(f"  {method} {path}")
    print(f"  Returned items/total: {endpoint_count(last_result['data'])}")
    print(f"  Average browser/API round-trip: {avg_total:.2f} ms")
    print(f"  Min / Max round-trip: {min_total:.2f} ms / {max_total:.2f} ms")

    if avg_backend is not None:
        print(f"  Average backend X-Process-Time-ms: {avg_backend:.2f} ms")
    else:
        print("  Backend time header not found. Use main_indexing_timing_v5.py to enable it.")


def main():
    print("WiseBank API Benchmark")
    print("Start backend first: uvicorn main:app --reload")
    print(f"Base URL: {BASE_URL}")
    print(f"Repeat count per endpoint: {REPEAT_COUNT}\n")

    token, user = login()
    role = user.get("role")
    employee_code = user.get("employee_code")
    customer_code = user.get("customer_code")

    tests = []

    if role == "CUSTOMER":
        tests.extend([
            ("OLD customer loans without pagination", "GET", f"/loans/customer/{customer_code}"),
            ("NEW customer loans with pagination", "GET", "/api/v1/loans/customer?page=1&limit=10"),
        ])
    elif role == "LOAN_OFFICER":
        tests.extend([
            ("OLD loan officer queue without pagination", "GET", f"/loans/loan-officer/{employee_code}"),
            ("NEW loan officer queue with pagination", "GET", "/api/v1/loans/loan-officer?page=1&limit=10"),
        ])
    elif role == "RISK_OFFICER":
        tests.extend([
            ("OLD risk officer queue without pagination", "GET", f"/loans/risk-officer/{employee_code}"),
            ("NEW risk officer queue with pagination", "GET", "/api/v1/loans/risk-officer?page=1&limit=10"),
        ])
    elif role == "BANK_MANAGER":
        tests.extend([
            ("OLD manager queue without pagination", "GET", f"/loans/manager/{employee_code}"),
            ("NEW manager queue with pagination", "GET", "/api/v1/loans/manager?page=1&limit=10"),
        ])
    elif role in ["ADMIN", "SUPER_ADMIN"]:
        tests.extend([
            ("OLD branches without pagination", "GET", "/branches"),
            ("NEW branches with pagination", "GET", "/api/v1/branches?page=1&limit=10"),
            ("OLD employees without pagination", "GET", f"/employees?viewer_code={urllib.parse.quote(employee_code or user.get('user_code') or '')}"),
            ("NEW employees with pagination", "GET", "/api/v1/employees?page=1&limit=10"),
        ])
    else:
        print(f"No benchmark group configured for role: {role}")
        return

    for label, method, path in tests:
        benchmark_endpoint(label, method, path, token)

    print("\nHow to compare:")
    print("1. Run this script before adding indexes and save the average times.")
    print("2. Replace backend/main.py with main_indexing_timing_v5.py and restart backend.")
    print("3. Run this script again and compare OLD vs NEW timings.")


if __name__ == "__main__":
    main()
