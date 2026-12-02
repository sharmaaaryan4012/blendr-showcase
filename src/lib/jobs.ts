import { api } from "@/lib/api";

export interface Job<T = unknown> {
  id: string;
  status: "queued" | "running" | "done" | "error";
  stage: string;
  progress: number;
  result: T | null;
  error: string | null;
}

/** Poll a background job until it finishes; calls onUpdate on every change. */
export async function waitForJob<T>(id: string, onUpdate: (j: Job<T>) => void, everyMs = 1200): Promise<T> {
  for (;;) {
    const res = await fetch(api(`/api/jobs/${id}`), { cache: "no-store" });
    if (!res.ok) throw new Error(`Lost track of the job (${res.status})`);
    const job = (await res.json()) as Job<T>;
    onUpdate(job);
    if (job.status === "done") return job.result as T;
    if (job.status === "error") throw new Error(job.error || "Something went wrong");
    await new Promise((r) => setTimeout(r, everyMs));
  }
}
