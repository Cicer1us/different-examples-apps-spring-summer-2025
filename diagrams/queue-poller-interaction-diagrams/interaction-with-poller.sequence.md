```mermaid
sequenceDiagram
  autonumber
  participant Client as Client / User
  participant FO as front-office-api
  participant QP as queue-poller service
  participant DB as Tasks DB
  participant QQ as Tasks Queue
  participant RP as Runpod Instance

  Note over RP: Initial state: Sleeping

  Client->>FO: POST /tasks (create new task)
  FO->>DB: INSERT task (status=pending)
  FO->>QQ: Push task to queue
  FO->>QP: POST /start-instance-if-needed
  alt Instance sleeping or stopped
    QP->>RP: /start-instance-if-needed, update database field
    RP-->>QP: Instance running
  else Already running
    QP-->>FO: 200 OK (no-op)
  end

  Note over QP: Begin 30-min scheduled check

  QP->>DB: Query pending tasks?
  alt Pending tasks exist
    QP-->>QP: Reschedule next check in 30 min
    QQ->>RP: Consume pending task(s) from queue
    RP->>DB: Pop/claim task(s), update db status to claimed
    RP->>DB: Update task(s) status to running
    Note over RP: Task could be generating too long or stuck, we have to do parrallel processing and update Db lease timeout
    RP->>DB: Submit job(s), update db task to gen_completed or gen_failed
    RP->>QQ: Push completed task(s) to queue
    QQ->>FO: Consume completed task(s) from queue
    FO->>DB: Update task(s) status to succeeded/failed
    FO->>Client: Notify user of task completion
  else No pending tasks
    QP->>RP: Halt/stop instance
    RP-->>QP: Instance sleeping
    QP-->>QP: Cancel future checks
  end

  Note over FO,QP: FO can trigger again on future task creation
```

```mermaid
stateDiagram-v2
  [*] --> Sleeping

  Sleeping --> Starting : start-instance-if-needed
  Starting --> Running : instance_ready
  Starting --> Sleeping : start_failed / backoff

  Running --> Running : pending_tasks_found (keep alive + reschedule check)
  Running --> Stopping : no_pending_tasks

  Stopping --> Sleeping : instance_stopped
  Stopping --> Running : new_task_arrived (cancel stop + continue)

  note right of Running
    Poller schedules a 30-min check.
    If pending tasks exist, it reschedules.
    If not, it halts the instance.
  end note

```

### Problem with queue poller interaction ChatGPT solution

Great question — this is the classic “phantom pending” problem.
Fix it by making task ownership and liveness explicit and by running a lightweight reconciler. Here’s a battle-tested pattern that works with your 3 services (front-office-api, queue-poller, ai-generation/consumer + Runpod).

1. Task model (make “pending” unambiguous)

Add these fields:

status: NEW | CLAIMED | RUNNING | SUCCEEDED | FAILED | CANCELED | DEAD

attempt: int, max_attempts: int

claimed_by: string (worker/pod id)

lease_expires_at: timestamp (visibility timeout)

heartbeat_at: timestamp (liveness)

external_job_id: string (Runpod job id)

result_uri: string (artifact location)

error_code, error_msg: text

idempotency_key: string (from FO/API on task creation)

Invariant: Only NEW (or RETRYABLE if you use that name) is “truly pending.”
CLAIMED/RUNNING are “in progress” only while the lease is valid.
Anything with \*\*expired lease is not “pending”; it’s stuck and eligible for retry/reclaim.

2. Leasing + heartbeats (prevents ghosts)

Claim: worker does an atomic “take”:

```sql
UPDATE tasks
SET status='CLAIMED',
claimed_by = $worker_id,
lease_expires_at = NOW() + INTERVAL '10 minutes',
attempt = attempt + 1
WHERE id IN (
SELECT id FROM tasks
WHERE status IN ('NEW','RETRYABLE')
AND (lease_expires_at IS NULL OR lease_expires_at <= NOW())
ORDER BY created_at
FOR UPDATE SKIP LOCKED
LIMIT $batch
)
RETURNING \*;
```

Promote to RUNNING when you actually submit to Runpod; keep the same lease.

Heartbeat: every ~1–2 min, worker extends lease:

```sql
UPDATE tasks
SET heartbeat_at = NOW(),
lease_expires_at = NOW() + INTERVAL '10 minutes'
WHERE id = $id AND claimed_by = $worker_id;
```

Complete (idempotent):

```sql
UPDATE tasks
SET status = $final_status, result_uri=$uri, error_code=$e1, error_msg=$e2,
claimed_by=NULL, lease_expires_at=NULL
WHERE id=$id
AND (status IN ('CLAIMED','RUNNING')); -- allow repeated “complete”
```

Use idempotency_key to make “submit result” safe to retry.

3. Reconciler (cleans up mismatches)

Run inside queue-poller (separate from the 30-min “halt check”), every 1–5 minutes:

Expired leases:

```sql
UPDATE tasks
SET status = CASE WHEN attempt < max_attempts THEN 'RETRYABLE' ELSE 'DEAD' END,
claimed_by=NULL, lease_expires_at=NULL
WHERE status IN ('CLAIMED','RUNNING')
AND lease_expires_at <= NOW();
```

Heuristic “finished but pending”:
For tasks that look stuck but have artifacts:

If status IN ('NEW','RETRYABLE','CLAIMED','RUNNING') and result_uri exists (or Runpod says job is COMPLETED) → mark SUCCEEDED.

If Runpod job says FAILED → mark FAILED and capture error.

This solves your exact scenario: even if the AI service crashed after finishing, the reconciler will mark tasks SUCCEEDED based on artifacts / Runpod job status.

4. What the queue-poller counts before halting Runpod

When doing the 30-minute check, don’t just count status != SUCCEEDED. Use:

Keep running if there exists any task that is:

NEW or RETRYABLE, or

CLAIMED/RUNNING with a valid lease (lease_expires_at > NOW()).

Okay to halt if no tasks satisfy the above. (Expired-lease “zombies” don’t keep the instance alive; the reconciler will requeue or finish them.)

5. Retries, DLQ, and safety rails

Backoff strategy (e.g., exponential): on each reclaim, set next_earliest_start_at.

After max_attempts, move to DEAD (DLQ) for manual inspection.

Make /start-instance-if-needed idempotent.

If a “stop” is pending but a new task arrives, cancel the stop (simple flag in DB or by re-checking right before halting).

6. Optional but valuable

Outbox pattern for front-office-api: persist “task created” event and deliver reliably to queue-poller (prevents missed wake-ups).

Metrics/alerts:

count of tasks with status IN ('CLAIMED','RUNNING') and lease_expires_at < NOW()

average attempts, reconcile corrections, stuck age percentiles.

Admin endpoints: requeue by id, force-complete with result_uri, force-stop Runpod, view active leases.

7. Tiny decision code for the 30-min scheduler
   -- Are there reasons to keep Runpod up?

```sql
   SELECT EXISTS (
   SELECT 1 FROM tasks
   WHERE (status IN ('NEW','RETRYABLE'))
   OR (status IN ('CLAIMED','RUNNING') AND lease_expires_at > NOW())
   ) AS keep_alive;
```

keep_alive = true → reschedule next check in 30 min.

keep_alive = false → halt instance.

TL;DR

Use leases + heartbeats so “in-progress” is provable, and a reconciler that trusts artifacts / Runpod job status to flip any lingering “pending” tasks to SUCCEEDED/FAILED. Then your “halt or keep alive” decision becomes reliable and won’t be fooled by stale DB rows.
