"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { EMPTY_TASK_FORM } from "@/lib/constants";
import type { Goal, Task, TaskForm } from "@/lib/types";
import { PageHeader } from "@/components/shell";
import { CheckButton, ModalActions, PageErrorState } from "@/components/shared";
import { Badge, Button, Card, ErrorNote, Field, Input, Loading, Modal, Progress, Textarea, cn, formatDate } from "@/components/ui";
import { IconPlus, IconTrash } from "@/components/icons";

export default function GoalDetailPage() {
  const params = useParams<{ id: string }>();
  const goalId = Number(params.id);

  const [goal, setGoal] = useState<Goal | null>(null);
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState<{ open: boolean; editing: Task | null }>({ open: false, editing: null });
  const [form, setForm] = useState<TaskForm>(EMPTY_TASK_FORM);
  const [modalError, setModalError] = useState<string | null>(null);

  const validGoalId = Number.isInteger(goalId) && goalId > 0;

  const load = useCallback(async () => {
    if (!validGoalId) {
      setError("That goal could not be found.");
      return;
    }
    setError(null);
    try {
      const [goalData, taskList] = await Promise.all([api.goal(goalId), api.tasks(goalId)]);
      setGoal(goalData);
      setTasks(taskList);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [goalId, validGoalId]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setModalError(null);
    setForm(EMPTY_TASK_FORM);
    setModal({ open: true, editing: null });
  };

  const openEdit = (task: Task) => {
    setModalError(null);
    setForm({
      title: task.title,
      description: task.description ?? "",
      dueDate: task.dueDate ?? "",
      priority: task.priority,
    });
    setModal({ open: true, editing: task });
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setModalError(null);
    try {
      if (modal.editing) {
        await api.updateTask(modal.editing.taskId, {
          title: form.title,
          description: form.description || null,
          dueDate: form.dueDate || null,
          priority: form.priority,
          isCompleted: modal.editing.isCompleted,
        });
      } else {
        await api.createTask(goalId, {
          title: form.title,
          description: form.description || null,
          dueDate: form.dueDate || null,
          priority: form.priority,
        });
      }
      setModal({ open: false, editing: null });
      await load();
    } catch (err) {
      setModalError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const toggleGoalStatus = async () => {
    if (!goal) return;
    const nextStatus = goal.status === "Completed" ? "In Progress" : "Completed";
    try {
      await api.updateGoal(goal.goalId, {
        title: goal.title,
        pathId: goal.pathId,
        description: goal.description,
        category: goal.category,
        targetDate: goal.targetDate,
        status: nextStatus,
        priority: goal.priority,
      });
      await load();
    } catch (err) {
      setNote(errorMessage(err));
    }
  };

  const toggle = async (task: Task) => {
    try {
      await api.setTaskCompleted(task.taskId, !task.isCompleted);
      await load();
    } catch (err) {
      setNote(errorMessage(err));
    }
  };

  const remove = async (task: Task) => {
    if (!window.confirm(`Delete the task "${task.title}"?`)) return;
    try {
      await api.deleteTask(task.taskId);
      await load();
    } catch (err) {
      setNote(errorMessage(err));
    }
  };

  if (!goal || !tasks) {
    return error ? (
      <PageErrorState
        breadcrumb="Personal Goals › Goal"
        title="Goal"
        message={error}
        onRetry={validGoalId ? load : undefined}
        backHref="/goals"
        backLabel="← Back to goals"
      />
    ) : (
      <Loading label="Loading this goal…" />
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/goals" className="text-xs text-slate-500 hover:text-slate-700">
        ← Back to goals
      </Link>

      <PageHeader
        breadcrumb="Personal Goals › Details"
        title={goal.title}
        subtitle={`${goal.category} · due ${formatDate(goal.targetDate)}`}
        actions={
          <>
            <Button variant="secondary" onClick={toggleGoalStatus}>
              {goal.status === "Completed" ? "Reopen goal" : "Mark complete"}
            </Button>
            <Button onClick={openCreate}>
              <IconPlus className="h-4 w-4" /> New task
            </Button>
          </>
        }
      />

      {note ? <ErrorNote message={note} /> : null}

      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={goal.status === "Completed" ? "mint" : "sky"}>{goal.status}</Badge>
          <Badge tone="slate">{goal.priority} priority</Badge>
          {goal.pathTitle ? <Badge tone="gold">{goal.pathTitle}</Badge> : null}
        </div>
        {goal.description ? <p className="mt-3 text-sm text-slate-600">{goal.description}</p> : null}
        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            {goal.completedTasks} of {goal.totalTasks} tasks complete
          </span>
          <span className="font-medium text-compass-700">{Math.round(goal.progressPercentage)}%</span>
        </div>
        <Progress value={goal.progressPercentage} className="mt-2" />
      </Card>

      <Card className="p-6">
        <h2 className="text-[17px] font-semibold tracking-tight text-ink">Tasks</h2>
        <ul className="mt-3 divide-y divide-compass-50">
          {tasks.length === 0 ? (
            <li className="py-8 text-sm leading-relaxed text-slate-500">No tasks yet. Add the first step you can finish this week.</li>
          ) : (
            tasks.map((task) => (
              <li key={task.taskId} className="flex items-start gap-3 py-3">
                <CheckButton
                  size="md"
                  checked={task.isCompleted}
                  onClick={() => toggle(task)}
                  aria-label={task.isCompleted ? "Mark as not done" : "Mark as done"}
                  className="mt-0.5"
                />
                <div className="min-w-0 flex-1">
                  <p className={cn("text-sm text-slate-800", task.isCompleted && "line-through text-slate-400")}>
                    {task.title}
                  </p>
                  <p className="text-xs text-slate-400">
                    {task.dueDate ? `Due ${formatDate(task.dueDate)} · ` : ""}
                    {task.priority} priority
                  </p>
                  {task.description ? <p className="mt-1 text-xs text-slate-500">{task.description}</p> : null}
                </div>
                <div className="flex shrink-0 items-center gap-2 text-xs">
                  <button type="button" onClick={() => openEdit(task)} className="text-slate-500 hover:text-slate-700">
                    Edit
                  </button>
                  <button type="button" onClick={() => remove(task)} className="text-slate-400 hover:text-coral">
                    <IconTrash className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </Card>

      <Modal open={modal.open} title={modal.editing ? "Edit task" : "New task"} onClose={() => setModal({ open: false, editing: null })}>
        <form onSubmit={save} className="space-y-3">
          {modalError ? <ErrorNote message={modalError} /> : null}
          <Field label="Title">
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Due date">
              <Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </Field>
            <Field label="Priority">
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </Field>
          </div>
          <Field label="Notes">
            <Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <ModalActions
            onCancel={() => setModal({ open: false, editing: null })}
            busy={busy}
            submitLabel="Save task"
          />
        </form>
      </Modal>
    </div>
  );
}
