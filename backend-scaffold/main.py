"""
Blendr API: structural outline only.

The production service (song analysis, cue models, set planner and DJ engine)
lives in a private repository. These stubs show the shape of the endpoints the
web app in this repo talks to, so the frontend can be read on its own.
"""

from typing import List, Literal, Optional

from fastapi import FastAPI, File, UploadFile
from pydantic import BaseModel

app = FastAPI(title="Blendr API (outline)")


class MixRequest(BaseModel):
    track_ids: List[str]
    min_play_sec: Optional[List[Optional[float]]] = None   # one per song; null lets Blendr decide
    blend: Literal["perform", "weave", "transition"] = "perform"


class OrderRequest(BaseModel):
    track_ids: List[str]


@app.get("/api/tracks")
def tracks():
    """Library: each song's title, tempo, key and length."""
    raise NotImplementedError


@app.post("/api/upload")
async def upload(file: UploadFile = File(...)):
    """Save a song and prepare it in the background. Returns {job_id, track_id, title}."""
    raise NotImplementedError


@app.get("/api/jobs/{job_id}")
def job(job_id: str):
    """Background job status: {status, stage, progress, result, error}."""
    raise NotImplementedError


@app.post("/api/ai/order")
def order(req: OrderRequest):
    """Suggested running order. Returns {track_ids}."""
    raise NotImplementedError


@app.post("/api/ai/mix")
def mix(req: MixRequest):
    """Start a mix in the background. Returns {job_id, mix_id}; the job result is the finished set."""
    raise NotImplementedError


@app.get("/api/ai/mix/{mix_id}")
def finished_set(mix_id: str):
    """A finished set for share links: {mix_url, duration_seconds, timeline, songs}."""
    raise NotImplementedError
