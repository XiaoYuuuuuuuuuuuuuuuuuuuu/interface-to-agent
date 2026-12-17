import json

import httpx
import pytest
from fastapi.testclient import TestClient

import live

client = TestClient(live.app)


@pytest.fixture
def api(tmp_path, monkeypatch):
    monkeypatch.setattr(live, "DB", tmp_path / "manuals.sqlite")
    for key, value in dict(MODEL_BASE="https://model.invalid/v1", MODEL_KEY="dummy",
                           MODEL="chat", EMBED_MODEL="vec").items():
        monkeypatch.setenv(key, value)
    state = {"reply": {"content": json.dumps({"answer": "F7 检查滤网", "source": "E01-1"})}}

    def mock(url, **kw):
        assert kw["headers"]["Authorization"] == "Bearer dummy"
        req = httpx.Request("POST", url)
        if state.get("timeout"):
            raise httpx.ReadTimeout("slow", request=req)
        if url.endswith("/embeddings"):
            items = kw["json"]["input"]
            data = [dict(index=i, embedding=[1, 0] if "F7" in text else [0, 1])
                    for i, text in enumerate(items)]
            result = {"data": state.get("vectors", data[::-1])}
        else:
            result = {"choices": [{"message": state["reply"]}]}
        return httpx.Response(200, request=req, json=result)

    monkeypatch.setattr(httpx, "post", mock)
    assert live.build() == len(live.rows)
    return state


def test_recall_and_citations(api):
    hits = live.recall(live.Query(q="E01 F7"))
    assert hits[0]["id"] == "E01-1" and all(r["device"] == "E01" for r in hits)
    assert client.post("/answer", json={"q": "E01 F7"}).json()["source"] == "E01-1"
    for q in ("E01 E02 F7", "E09 F7", "F7"):
        assert client.post("/answer", json={"q": q}).json() == live.REFUSE
    for src, answer in (("E02-1", "F7 检查滤网"), ("E01-1", "伪造文本")):
        api["reply"] = {"content": json.dumps(dict(source=src, answer=answer))}
        assert client.post("/answer", json={"q": "E01 F7"}).json() == live.REFUSE


def test_rebuild(api, monkeypatch):
    monkeypatch.setenv("EMBED_MODEL", "v2")
    assert client.post("/answer", json={"q": "E01 F7"}).status_code == 503
    live.build()
    api["vectors"] = [{"index": 0, "embedding": [1]}]
    assert client.post("/answer", json={"q": "E01 F7"}).status_code == 502


def test_failures(api):
    api["reply"] = {"content": "bad json"}
    assert client.post("/answer", json={"q": "E01 F7"}).status_code == 502
    api["vectors"] = [{"index": 0, "embedding": [0, 0]}]
    assert client.post("/answer", json={"q": "E01 F7"}).status_code == 502
    api["timeout"] = True
    assert client.post("/answer", json={"q": "E01 F7"}).status_code == 504


def test_tools(api):
    def call(name, args, q="查工单7", count=1):
        fn = {"name": name, "arguments": json.dumps(args)}
        api["reply"] = {"tool_calls": [{"function": fn}] * count}
        return client.post("/plan", json={"q": q}).json()

    name = "getTicketStatus"
    assert call(name, {"ticketId": 7}) == {"tool": name, "ticketId": 7}
    assert call("manual", {"device": "E01"}, "E01清洁") == {"tool": "manual", "device": "E01"}
    for args in ({"ticketId": 8}, {"ticketId": 7, "admin": True}, {"ticketId": "7"}):
        assert call(name, args) == {"tool": "clarify"}
    assert call("close", {"ticketId": 7}) == {"tool": "clarify"}
    assert call(name, {"ticketId": 7}, count=2) == {"tool": "clarify"}
    assert call(name, {"ticketId": True}, "查工单1") == {"tool": "clarify"}
    assert client.post("/finish", json={"state": "OPEN"}).json()["answer"] == "OPEN"
    assert client.post("/finish", json={"tool": "close"}).status_code == 422
def test_report(api, capsys):
    live.evaluate()
    output = capsys.readouterr().out
    assert "semantic dev Hit@3=" in output and "supported=1/12" in output
    assert "refuse=" in output and "max_ms=" in output
