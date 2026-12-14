"use client";
import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { EMPTY_MILESTONE_FORM, EMPTY_TRACK_FORM, RESOURCE_FILTERS, type ResourceFilter } from "@/lib/constants";
import type { Milestone, MilestoneForm, Resource, Track, TrackDetail, TrackForm } from "@/lib/types";
import { PageHeader } from "@/components/shell";
import { CheckButton, FilterTabs, ModalActions, PageErrorState } from "@/components/shared";
import {
  Badge,
  Button,
  Card,
  ErrorNote,
  Field,
  Input,
  Loading,
  Modal,
  Progress,
  Textarea,
  cn,
  formatDate,
} from "@/components/ui";
import { IconCheck, IconClock, IconPencil, IconPlus, IconSparkle, IconTrash } from "@/components/icons";

export default function CareerPage() {
  const [tracks, setTracks] = useState<Track[] | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<TrackDetail | null>(null);
  const [resources, setResources] = useState<Resource[] | null>(null);
  const [resourceFilter, setResourceFilter] = useState<ResourceFilter>("All resources");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [trackModal, setTrackModal] = useState<{ open: boolean; editing: Track | null }>({ open: false, editing: null });
  const [trackForm, setTrackForm] = useState<TrackForm>(EMPTY_TRACK_FORM);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [milestoneOpen, setMilestoneOpen] = useState(false);
  const [milestoneForm, setMilestoneForm] = useState<MilestoneForm>(EMPTY_MILESTONE_FORM);
  const [milestoneError, setMilestoneError] = useState<string | null>(null);

  const loadTracks = useCallback(async (): Promise<Track[]> => {
    setError(null);
    try {
      const [list, resourceList] = await Promise.all([
        api.tracks(),
        api.resources().catch((err) => {
          setNote(errorMessage(err));
          return [] as Resource[];
        }),
      ]);
      setTracks(list);
      setResources(resourceList);
      setSelectedId((current) => {
        if (current && list.some((t) => t.pathId === current)) return current;
        return list[0]?.pathId ?? null;
      });
      return list;
    } catch (err) {
      setError(errorMessage(err));
      return [];
    }
  }, []);

  const loadDetail = useCallback(async (pathId: number) => {
    try {
      setDetail(await api.track(pathId));
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void loadTracks();
  }, [loadTracks]);

  useEffect(() => {
    if (selectedId) void loadDetail(selectedId);
    else setDetail(null);
  }, [selectedId, loadDetail]);

  const refresh = async (overrideId?: number | null) => {
    const list = await loadTracks();
    const targetId = overrideId !== undefined ? overrideId : selectedId;
    if (targetId && list.some((t) => t.pathId === targetId)) {
      await loadDetail(targetId);
    } else {
      setDetail(null);
    }
  };

  const openCreate = () => {
    setTrackError(null);
    setTrackForm(EMPTY_TRACK_FORM);
    setTrackModal({ open: true, editing: null });
  };

  const openEdit = (track: Track) => {
    setTrackError(null);
    setTrackForm({
      title: track.title,
      category: track.category,
      description: track.description ?? "",
      status: track.status,
    });
    setTrackModal({ open: true, editing: track });
  };

  const saveTrack = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setTrackError(null);
    try {
      let nextSelected = selectedId;
      if (trackModal.editing) {
        await api.updatePath(trackModal.editing.pathId, {
          title: trackForm.title,
          category: trackForm.category,
          description: trackForm.description || null,
          status: trackForm.status,
        });
      } else {
        const created = await api.createPath({
          title: trackForm.title,
          category: trackForm.category,
          description: trackForm.description || null,
          status: trackForm.status,
        });
        nextSelected = created.pathId;
        setSelectedId(created.pathId);
      }
      setTrackModal({ open: false, editing: null });
      await refresh(nextSelected);
    } catch (err) {
      setTrackError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const removeTrack = async (track: Track) => {
    if (!window.confirm(`Delete the track "${track.title}"? Its milestones are removed with it.`)) return;
    setNote(null);
    try {
      await api.deletePath(track.pathId);
      const remaining = (tracks ?? []).filter((t) => t.pathId !== track.pathId);
      const nextId = selectedId === track.pathId ? (remaining[0]?.pathId ?? null) : selectedId;
      setSelectedId(nextId);
      await refresh(nextId);
    } catch (err) {
      setNote(errorMessage(err));
    }
  };

  const openAddMilestone = () => {
    setMilestoneError(null);
    setMilestoneForm(EMPTY_MILESTONE_FORM);
    setMilestoneOpen(true);
  };

  const addMilestone = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedId) return;
    setBusy(true);
    setMilestoneError(null);
    try {
      await api.addMilestone(selectedId, {
        title: milestoneForm.title,
        tag: milestoneForm.tag || null,
        targetDate: milestoneForm.targetDate || null,
      });
      setMilestoneOpen(false);
      setMilestoneForm(EMPTY_MILESTONE_FORM);
      await refresh();
    } catch (err) {
      setMilestoneError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleMilestone = async (milestone: Milestone) => {
    const completed = milestone.status === "Completed";
    try {
      await api.setMilestoneCompleted(milestone.milestoneId, !completed);
      await refresh();
    } catch (err) {
      setNote(errorMessage(err));
    }
  };

  const toggleResource = async (item: Resource) => {
    try {
      await api.setResourceCompleted(item.resourceId, !item.isCompleted);
      await refresh();
    } catch (err) {
      setNote(errorMessage(err));
    }
  };

  if (!tracks) {
    return error ? (
      <PageErrorState breadcrumb="Career & Learning" title="Career & Learning" message={error} onRetry={loadTracks} />
    ) : (
      <Loading label="Loading your tracks…" />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Career & Learning"
        title="Career & Learning"
        subtitle="Pick a track, then work through its milestones one at a time."
        actions={
          <Button onClick={openCreate}>
            <IconPlus className="h-4 w-4" /> New track
          </Button>
        }
      />

      {note ? <ErrorNote message={note} /> : null}

      {tracks.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-slate-600">You have no tracks yet. Create one to plan a roadmap.</p>
          <div className="mt-4 flex justify-center">
            <Button onClick={openCreate}>Create a track</Button>
          </div>
        </Card>
      ) : (
        <>
          <div className="grid gap-3 md:grid-cols-2">
            {tracks.map((track) => (
              <div
                key={track.pathId}
                className={cn(
                  "rounded-2xl border bg-white p-5 text-left shadow-card transition",
                  selectedId === track.pathId ? "border-compass-400 ring-1 ring-compass-200" : "border-compass-100",
                )}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(track.pathId)}
                  className="w-full text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[17px] font-semibold tracking-tight text-ink">{track.title}</p>
                      <p className="text-xs text-slate-500">
                        {track.milestoneCount} milestones · {track.progressPercentage}% complete
                      </p>
                    </div>
                    {track.nextReviewAt ? <Badge>Next review {formatDate(track.nextReviewAt)}</Badge> : <Badge>{track.status}</Badge>}
                  </div>
                  <Progress value={track.progressPercentage} className="mt-4" />
                  {track.tags.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {track.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} tone="slate">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </button>
                <div className="mt-3 flex items-center gap-3 text-xs text-slate-400">
                  <button
                    type="button"
                    onClick={() => openEdit(track)}
                    className="inline-flex items-center gap-1 hover:text-slate-600"
                  >
                    <IconPencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeTrack(track)}
                    className="inline-flex items-center gap-1 hover:text-coral"
                  >
                    <IconTrash className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {detail ? (
            <Card className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[17px] font-semibold tracking-tight text-ink">Your roadmap</h2>
                  <p className="text-xs text-slate-500">{detail.milestoneCount} milestones on {detail.title}</p>
                </div>
                <Button variant="secondary" onClick={openAddMilestone}>
                  <IconPlus className="h-4 w-4" /> Add milestone
                </Button>
              </div>

              <ol className="mt-5 space-y-3">
                {detail.milestones.length === 0 ? (
                  <li className="rounded-xl border border-dashed border-compass-200 px-4 py-6 text-center text-sm text-slate-500">
                    No milestones yet. Add the first step and the roadmap starts here.
                  </li>
                ) : (
                  detail.milestones.map((milestone, index) => {
                    const completed = milestone.status === "Completed";
                    return (
                      <li key={milestone.milestoneId} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <span
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold",
                              completed
                                ? "bg-compass-600 text-white"
                                : milestone.isCurrent
                                  ? "border-2 border-compass-600 text-compass-700"
                                  : "bg-compass-50 text-slate-400",
                            )}
                          >
                            {completed ? <IconCheck className="h-4 w-4" /> : index + 1}
                          </span>
                          {index < detail.milestones.length - 1 ? <span className="mt-1 w-px flex-1 bg-compass-100" /> : null}
                        </div>
                        <div className="mb-2 flex-1 rounded-xl border border-compass-100 p-4">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium text-slate-800">{milestone.title}</p>
                              <p className="text-xs text-slate-500">
                                {milestone.completedLessons} of {milestone.totalLessons} lessons
                                {milestone.targetDate ? ` · due ${formatDate(milestone.targetDate)}` : ""}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {milestone.tag ? <Badge tone="sky">{milestone.tag}</Badge> : null}
                              {completed ? <Badge>Completed</Badge> : milestone.isCurrent ? <Badge tone="gold">Current</Badge> : null}
                            </div>
                          </div>
                          <Progress value={milestone.progressPercentage} className="mt-3 h-1.5" />
                          <div className="mt-3 flex flex-wrap gap-3 text-xs">
                            <button
                              type="button"
                              onClick={() => toggleMilestone(milestone)}
                              className="font-medium text-compass-700 hover:underline"
                            >
                              {completed ? "Reopen" : "Mark complete"}
                            </button>
                            {milestone.lessons.length > 0 ? (
                              <details className="w-full">
                                <summary className="cursor-pointer text-slate-500">Lessons ({milestone.lessons.length})</summary>
                                <ul className="mt-2 space-y-1.5">
                                  {milestone.lessons.map((lesson) => (
                                    <li key={lesson.lessonId} className="flex items-center gap-2 text-slate-600">
                                      <CheckButton
                                        size="sm"
                                        checked={lesson.isCompleted}
                                        aria-label={lesson.isCompleted ? "Mark lesson not done" : "Mark lesson done"}
                                        onClick={async () => {
                                          try {
                                            await api.setLessonCompleted(lesson.lessonId, !lesson.isCompleted);
                                            await refresh();
                                          } catch (err) {
                                            setNote(errorMessage(err));
                                          }
                                        }}
                                      />
                                      <span className={lesson.isCompleted ? "line-through" : ""}>{lesson.title}</span>
                                      {lesson.durationMinutes ? (
                                        <span className="text-[11px] text-slate-400">{lesson.durationMinutes} min</span>
                                      ) : null}
                                    </li>
                                  ))}
                                </ul>
                              </details>
                            ) : null}
                          </div>
                        </div>
                      </li>
                    );
                  })
                )}
              </ol>
            </Card>
          ) : null}
        </>
      )}

      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold tracking-tight text-ink">Resources</h2>
            <p className="text-xs text-slate-500">Articles, videos and reads that go with your tracks.</p>
          </div>
          <FilterTabs
            options={RESOURCE_FILTERS}
            value={resourceFilter}
            onChange={setResourceFilter}
            variant="soft"
          />
        </div>

        {resources === null ? (
          <p className="mt-4 text-sm text-slate-500">Loading your resources…</p>
        ) : (
          (() => {
            const visibleResources = resources.filter((item) => {
              if (resourceFilter === "Articles") return item.type === "Article";
              if (resourceFilter === "Videos") return item.type === "Video";
              return true;
            });
            if (visibleResources.length === 0) {
              return (
                <p className="mt-4 rounded-xl bg-compass-50 px-4 py-6 text-center text-sm text-slate-500">
                  No resources in this view yet. Try another tab.
                </p>
              );
            }
            return (
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {visibleResources.slice(0, 6).map((item) => (
                  <div
                    key={item.resourceId}
                    className="flex flex-col justify-between rounded-2xl border border-compass-100 bg-white p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-compass-50 text-compass-600">
                          <IconSparkle className="h-4 w-4" />
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <IconClock className="h-3 w-3" />
                          {item.type}
                          {item.durationMinutes ? ` · ${item.durationMinutes} min` : ""}
                        </span>
                      </div>
                      <p className={cn("mt-3 text-sm font-medium leading-snug text-ink", item.isCompleted && "text-slate-400 line-through")}>
                        {item.title}
                      </p>
                      {item.tag ? (
                        <span className="mt-2 inline-flex rounded-full bg-compass-50 px-2 py-0.5 text-[11px] text-compass-700">
                          {item.tag}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-compass-50 pt-3 text-xs">
                      <button
                        type="button"
                        onClick={() => toggleResource(item)}
                        className={cn(
                          "inline-flex items-center gap-1.5 font-medium transition",
                          item.isCompleted ? "text-compass-700" : "text-slate-500 hover:text-compass-700",
                        )}
                      >
                        <IconCheck className="h-3.5 w-3.5" />
                        {item.isCompleted ? "Completed" : "Mark done"}
                      </button>
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-compass-700 hover:underline"
                        >
                          Open →
                        </a>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()
        )}
      </Card>

      <Modal
        open={trackModal.open}
        title={trackModal.editing ? "Edit track" : "New track"}
        onClose={() => setTrackModal({ open: false, editing: null })}
      >
        <form onSubmit={saveTrack} className="space-y-3">
          {trackError ? <ErrorNote message={trackError} /> : null}
          <Field label="Title">
            <Input value={trackForm.title} onChange={(e) => setTrackForm({ ...trackForm, title: e.target.value })} required />
          </Field>
          <Field label="Category">
            <Input value={trackForm.category} onChange={(e) => setTrackForm({ ...trackForm, category: e.target.value })} required />
          </Field>
          <Field label="Description">
            <Textarea
              rows={3}
              value={trackForm.description}
              onChange={(e) => setTrackForm({ ...trackForm, description: e.target.value })}
            />
          </Field>
          <Field label="Status">
            <select value={trackForm.status} onChange={(e) => setTrackForm({ ...trackForm, status: e.target.value })}>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </Field>
          <ModalActions
            onCancel={() => setTrackModal({ open: false, editing: null })}
            busy={busy}
            submitLabel="Save"
          />
        </form>
      </Modal>

      <Modal open={milestoneOpen} title="Add milestone" onClose={() => setMilestoneOpen(false)}>
        <form onSubmit={addMilestone} className="space-y-3">
          {milestoneError ? <ErrorNote message={milestoneError} /> : null}
          <Field label="Title">
            <Input
              value={milestoneForm.title}
              onChange={(e) => setMilestoneForm({ ...milestoneForm, title: e.target.value })}
              required
            />
          </Field>
          <Field label="Tag" hint="Optional, for example: User research">
            <Input value={milestoneForm.tag} onChange={(e) => setMilestoneForm({ ...milestoneForm, tag: e.target.value })} />
          </Field>
          <Field label="Target date">
            <Input
              type="date"
              value={milestoneForm.targetDate}
              onChange={(e) => setMilestoneForm({ ...milestoneForm, targetDate: e.target.value })}
            />
          </Field>
          <ModalActions
            onCancel={() => setMilestoneOpen(false)}
            busy={busy}
            submitLabel="Add milestone"
            busyLabel="Adding…"
          />
        </form>
      </Modal>
    </div>
  );
}
