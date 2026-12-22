# Thinking Hub export guide

Use **Settings → Export & Import**. Keep Full Backup private. For an outside review, start with the smallest useful selection and inspect the actual text. A title can contain a name, a birthday or confidential work. Downloading an export creates a local file.

| Purpose | Scope | What to expect |
|---|---|---|
| Restore or move a workspace | Full Backup (`full`) | All saved sections listed below. Import can overwrite local records. Save a separate backup first. |
| Review priorities | AI Context (`curated`) | A read-only preview of selected fields from open projects and tasks, active quarters and unarchived decisions. |
| Inspect one tool | Current Tool (`current`) | Read-only data from the active tool’s registered keys. May include private notes. |

The Hub saves pending edits before exporting. If a save fails, keep the editor open and retry. **Encrypted Full Backup** wraps the full JSON in a `thinking-hub-encrypted` envelope. Keep the passphrase separately. The browser importer requires a decrypted backup. Older files may contain credentials.

## What AI Context includes

- Projects keep id, name and status. Open tasks keep id, title, status, priority and due.
- Quarters keep id and label. Objectives keep id, title and status when present.
- Decisions keep id, title, type and status when present.
- The file includes section mappings and a summary. Review the refreshed preview if the records change before download.

Missing fields give no evidence about the complete record. People, Schedule, Journal entries, Cabinet, meetings, free-text descriptions and swipe history are outside this selection. A separately prepared Copilot slice has its own scope. For proposed edits use **Apply changes** and review each change. Reserve **Import Backup** for restoration.

## Reading version 2

This synthetic excerpt shows how a section name in `data` maps to its browser key in `storageKeys`. Unused sections can be absent.

```json
{
  "app": "Thinking Hub",
  "version": 2,
  "scope": "full",
  "exportedAt": "2026-12-16T00:00:00Z",
  "storageKeys": {"pending_ideas": "ideaswipe_pending_v1"},
  "data": {"pending_ideas": [{"id": "h1", "text": "Try a balcony garden", "source": "Learning: Garden notes", "createdAt": "2026-12-15T10:00:00Z"}]}
}
```

## Full Backup reference

| Section | Browser key | Contents |
|---|---|---|
| `projects` | `project-hub-v1` | Project list, members, concepts and group order. Tasks and milestones belong to their project. |
| `goals` | `goals-hub-v1` | quarters[] → objectives[] → keyResults[]. Check type, projectId, target, current, done and optional score. |
| `decisions` | `decision-hub-v1` | Array of choices, questions, notes and risks. Preserve source, reason, alternative, tags, revisitDate and outcome. |
| `weekly_reviews` | `review-hub-v1` | Week keys such as YYYY-Www hold wins, learn, block, notes and rocks. |
| `risks` | `risk-hub-v1` | risks[] includes probability, impact, mitigation, treatment, owner and reviewDate. |
| `meetings` | `meetings-hub-v1` | meetings[] holds one-off records or recurring series. See occurrence rules below. |
| `assumptions` | `assumptions-hub-v1` | assumptions[] includes the statement, status and its own confidence scale. |
| `schedule` | `schedule-v1` | items[], settings and dayTags. Calendar dates and times are local. |
| `learning_log` | `learning-hub-v1` | items[] includes title, author, URL, progress, notes, keyInsight and highlights with optional chapter references. |
| `priority_matrix` | `matrix-hub-v1` | Legacy records retained for backup. There is no current matrix screen. |
| `stakeholders` | `stakeholder-hub-v1` | stakeholders[] can contain names, roles, organizations, project links and private relationship notes. |
| `focus_sessions` | `focus-hub-v1` | sessions[] can include task and project references, duration, timing, energy and context. |
| `daily_log` | `log-hub-v1` | entries keyed by local YYYY-MM-DD with text, mood, learning and optional rituals. |
| `canvas` | `canvas-v1` | boards[] contains nodes, edges, lanes and views. Keep board IDs, activeBoardId, positions and connections together. |
| `idea_swiper` | `ideaswipe_history_v6` | Swipe history array with idea, vote, ts and sessionId. Earlier Learning exports may contain an object with an ideas array. |
| `pending_ideas` | `ideaswipe_pending_v1` | Unvoted Learning highlights with text, source, id and createdAt. Review in Ideas before treating anything as liked. |
| `cross_tool_links` | `hub-links-v1` | Array of links with endpoints a and b. Each identifies a tool and itemId. Endpoint order alone implies no dependency. |
| `activity_log` | `hub-activity-v1` | Usage log and seenAchievements. Opening a tool does not prove completion. |
| `settings` | `hub-settings-v1` | Preferences and profile. Current exports omit anthropicKey, obsidianIndex and obsidianIndexedAt. |
| `tool_portfolio` | `tool-portfolio-v1` | Array of tool records with status, ring, category, projectIds and optional notes. |
| `tag_registry` | `hub-tags-v1` | Shared tag registry. Preserve tag references on the source records too. |
| `capture_inbox` | `capture-hub-v1` | Inbox and recent log. A capture can carry a source key linking back to the original meeting. |
| `people` | `people-hub-v1` | Personal members and contact details. Birthday dates are stored in Schedule. |
| `vault_bridge` | `hub-vault-bridge-v1` | Vault import tracking including seen and changeSets. Preserve these to avoid repeat imports. |
| `signals_hub` | `signals-hub-v1` | Local readings, news, comments, followed signals, project plans and new ideas (`plans`), the radar (`radar`) and status picks (`choices`). A plan names its project in `hubProjectId`. The external mailbox is separate. |
| `cabinet` | `cabinet-v1` | Kept postcards and earlier fragments or motifs. A postcard can contain a copy of private Journal text. |

## How to read connected records

**Tasks and applications.** Follow `projects[].tasks[]` by id. Current statuses are `todo`, `inprogress`, `blocked`, `onhold` and `done`. An older task can use taskId or dueDate. A completed task can have done set or status done. Reopening clears done and completedAt. An application uses the same task with route, steps, reminders and history under application. Record returns and resubmissions in Projects → Applications. A stamped step alone does not establish approval.

**Meeting dates.** For a one-off meeting read notes, actionItems and decisions directly. For a series use occurrenceDates for scheduling and log entries by date for the writing. A meeting action can link to Capture through captureId or to a task through taskId or source.key. Check for promotion before suggesting another task. An absent capture alone proves nothing about completion.

**Signals links.** A plan step made into a task keeps `source.key` = `signals-step:<plan>/<step>`; the task owns its status. An idea made into a project keeps `signals-idea:<id>`. A radar event in Schedule has `sourceTool: "signals-hub"`; Schedule owns its dates. Do not add any of these again.

**Decisions.** Types include `decision`, `open`, `note` and `risk`. Schedule records a chosen line as a decision. Weekly blockers and open or deferred meeting items become open questions. Preserve source links and older numeric confidence. Empty confidence is unrated. Calibration uses explicit low, medium or high with outcomes held, partly or didnt. The value tooearly defers scoring.

**Dates.** Schedule items can be commitments, personal plans, observances, goal lines or focus windows. Preserve start, end, optional startTime and endTime, kind, repeat and personId. A yearly birthday starts in the chosen year, which may differ from the birth year. Religious days use supplied dates. Morning and afternoon leave use `off-am` and `off-pm` in dayTags. Update linked project dates at their source.

**History.** Preserve unknown fields and missing timestamps. Do not infer usage from a missing section. Retired boards are skipped during import. See [the shell](index.html) for EXPORT_KEY_LABELS, SCOPE_KEYS and contextFields.

## Questions for a limited review

- Which open tasks share a due date?
- Which decision titles might relate to a current objective? Explain the evidence and leave uncertain matches open.
- What information is missing before I can decide what to do next?
