"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api, errorMessage } from "@/lib/api";
import { EMPTY_GOAL_FORM, GOAL_FILTERS, type GoalFilter } from "@/lib/constants";
import { computeCategoryMomentum, horizonOf } from "@/lib/helpers";
import type { Goal, GoalForm, PathItem } from "@/lib/types";
import { PageHeader } from "@/components/shell";
import { FilterTabs, ModalActions, PageErrorState } from "@/components/shared";
import { Badge, Button, Card, ErrorNote, Field, Input, Loading, Modal, Progress, Textarea, formatDate, todayIso } from "@/components/ui";
import { IconPlus } from "@/components/icons";

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[] | null>(null);
  const [paths, setPaths] = useState<PathItem[]>([]);
  const [filter, setFilter] = useState<GoalFilter>("All goals");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState<{ open: boolean; editing: Goal | null }>({ open: false, editing: null });
  const [form, setForm] = useState<GoalForm>(EMPTY_GOAL_FORM);
  const [modalError, setModalError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const problems: string[] = [];
      const [goalList, pathList] = await Promise.all([
        api.goals(),
        api.paths().catch((err) => {
          problems.push(errorMessage(err));
          return [];
        }),
      ]);
      setGoals(goalList);
      setPaths(pathList);
      if (problems.length) setNote(problems[0]);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setModalError(null);
    setForm(EMPTY_GOAL_FORM);
    setModal({ open: true, editing: null });
  };

  const openEdit = (goal: Goal) => {
    setModalError(null);
    setForm({
      title: goal.title,
      pathId: goal.pathId ? String(goal.pathId) : "",
      category: goal.category,
      description: goal.description ?? "",
      targetDate: goal.targetDate ?? "",
      status: goal.status,
      priority: goal.priority,
    });
    setModal({ open: true, editing: goal });
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setModalError(null);
    const payload = {
      title: form.title,
      pathId: form.pathId ? Number(form.pathId) : null,
      category: form.category,
      description: form.description || null,
      targetDate: form.targetDate || null,
      status: form.status,
      priority: form.priority,
    };
    try {
      if (modal.editing) await api.updateGoal(modal.editing.goalId, payload);
      else await api.createGoal(payload);
      setModal({ open: false, editing: null });
      await load();
    } catch (err) {
      setModalError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (goal: Goal) => {
    if (!window.confirm(`Delete "${goal.title}"? Its tasks are removed with it.`)) return;
    try {
      await api.deleteGoal(goal.goalId);
      await load();
    } catch (err) {
      setNote(errorMessage(err));
    }
  };

  const visible = useMemo(() => {
    if (!goals) return [];
    if (filter === "All goals") return goals;
    return goals.filter((goal) => horizonOf(goal) === filter);
  }, [goals, filter]);

  const momentum = useMemo(() => computeCategoryMomentum(goals), [goals]);

  if (!goals) {
    return error ? (
      <PageErrorState breadcrumb="Personal Goals" title="Personal Goals" message={error} onRetry={load} />
    ) : (
      <Loading label="Loading your goals…" />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumb="Personal Goals"
        title="Personal Goals"
        subtitle="Choose what matters, then break it into tasks you can finish."
        actions={
          <Button onClick={openCreate}>
            <IconPlus className="h-4 w-4" /> New goal
          </Button>
        }
      />

      {note ? <ErrorNote message={note} /> : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterTabs options={GOAL_FILTERS} value={filter} onChange={setFilter} variant="card" />
        <p className="text-xs text-slate-400">{visible.length} goals</p>
      </div>

      {visible.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="text-[15px] font-semibold text-ink">No goals match this filter.</p>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">
            Switch back to All goals to see the rest, or create a new one.
          </p>
          <div className="mt-4 flex justify-center">
            <Button onClick={openCreate}>Create a goal</Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {visible.map((goal) => {
            const today = todayIso();
            const atRisk =
              goal.status !== "Completed" &&
              goal.status !== "Archived" &&
              Boolean(goal.targetDate && goal.targetDate < today);
            return (
              <Card key={goal.goalId} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400">{horizonOf(goal)}</p>
                    <p className="truncate text-[17px] font-semibold tracking-tight text-ink">{goal.title}</p>
                    <p className="text-xs text-slate-500">Due {formatDate(goal.targetDate)}</p>
                  </div>
                  {goal.status === "Completed" ? (
                    <Badge>Completed</Badge>
                  ) : goal.status === "Archived" ? (
                    <Badge tone="slate">Archived</Badge>
                  ) : atRisk ? (
                    <Badge tone="coral">At risk</Badge>
                  ) : (
                    <Badge>On track</Badge>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {goal.completedTasks} of {goal.totalTasks} tasks
                  </span>
                  <span className="font-medium text-compass-700">{Math.round(goal.progressPercentage)}%</span>
                </div>
                <Progress
                  value={goal.progressPercentage}
                  tone={atRisk ? "coral" : "green"}
                  className="mt-2"
                />

                <div className="mt-4 flex items-center gap-2">
                  <Link
                    href={`/goals/${goal.goalId}`}
                    className="rounded-lg bg-compass-50 px-3 py-1.5 text-xs font-medium text-compass-700"
                  >
                    View details
                  </Link>
                  <button type="button" onClick={() => openEdit(goal)} className="text-xs text-slate-500 hover:text-slate-700">
                    Edit
                  </button>
                  <button type="button" onClick={() => remove(goal)} className="text-xs text-slate-400 hover:text-coral">
                    Delete
                  </button>
                  <span className="ml-auto text-[11px] text-slate-400">
                    {goal.category} · {goal.priority} priority
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {momentum.length > 0 ? (
        <Card className="p-6">
          <h2 className="text-[17px] font-semibold tracking-tight text-ink">Goal momentum</h2>
          <p className="text-xs text-slate-500">How your focus is distributed across categories.</p>
          <ul className="mt-4 space-y-3">
            {momentum.map((row, index) => (
              <li key={row.category}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-slate-700">{row.category}</span>
                  <span className="text-xs text-slate-500">{row.value}%</span>
                </div>
                <Progress value={row.value} tone={index === 0 ? "green" : index === 1 ? "sky" : "gold"} className="mt-1.5 h-1.5" />
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Modal open={modal.open} title={modal.editing ? "Edit goal" : "New goal"} onClose={() => setModal({ open: false, editing: null })}>
        <form onSubmit={save} className="space-y-3">
          {modalError ? <ErrorNote message={modalError} /> : null}
          <Field label="Title">
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Track (optional)">
              <select value={form.pathId} onChange={(e) => setForm({ ...form, pathId: e.target.value })}>
                <option value="">No track</option>
                {paths.map((path) => (
                  <option key={path.pathId} value={path.pathId}>
                    {path.title}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Category">
              <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </Field>
            <Field label="Target date">
              <Input
                type="date"
                value={form.targetDate}
                min={modal.editing ? undefined : todayIso()}
                onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
              />
            </Field>
            <Field label="Priority">
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Archived">Archived</option>
              </select>
            </Field>
          </div>
          <Field label="Description">
            <Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <ModalActions
            onCancel={() => setModal({ open: false, editing: null })}
            busy={busy}
            submitLabel="Save goal"
          />
        </form>
      </Modal>
    </div>
  );
}
