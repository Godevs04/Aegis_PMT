'use client';

import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Zap,
  Plus,
  Loader2,
  Play,
  CheckCircle2,
  Clock,
  Target,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useWorkspaceStore } from '@/store/workspace-store';
import { useProjectsQuery } from '@/hooks/use-projects';
import {
  useSprintsQuery,
  useSprintAnalyticsQuery,
  useCreateSprintMutation,
  useStartSprintMutation,
  useCompleteSprintMutation,
  useBacklogQuery,
  useAddTasksToSprintMutation,
} from '@/hooks/use-sprints';
import { Sprint } from '@/services/sprint-service';

interface CreateSprintFormValues {
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
}

type BacklogTask = {
  _id: string;
  title: string;
  taskNumber?: number;
};

export default function SprintsPage() {
  const { currentWorkspaceId } = useWorkspaceStore();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [backlogSprintId, setBacklogSprintId] = useState<string>('');
  const [selectedBacklogIds, setSelectedBacklogIds] = useState<string[]>([]);

  const { data: projects, isLoading: isLoadingProjects } = useProjectsQuery(currentWorkspaceId);
  const effectiveProjectId = selectedProjectId ?? projects?.[0]?._id ?? null;
  const { data: sprints, isLoading: isLoadingSprints } = useSprintsQuery(
    effectiveProjectId,
    currentWorkspaceId
  );
  const activeSprintId = sprints?.find((s) => s.status === 'active')?._id ?? null;
  const { data: analytics } = useSprintAnalyticsQuery(activeSprintId);
  const { data: backlogRaw, isLoading: isLoadingBacklog } = useBacklogQuery(
    effectiveProjectId,
    currentWorkspaceId
  );
  const backlog = useMemo(
    () => (Array.isArray(backlogRaw) ? (backlogRaw as BacklogTask[]) : []),
    [backlogRaw]
  );

  const createMutation = useCreateSprintMutation();
  const startMutation = useStartSprintMutation();
  const completeMutation = useCompleteSprintMutation();
  const addTasksMutation = useAddTasksToSprintMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateSprintFormValues>({
    defaultValues: { name: '', goal: '', startDate: '', endDate: '' },
  });

  const assignableSprints = useMemo(
    () => (sprints || []).filter((s) => s.status === 'planning' || s.status === 'active'),
    [sprints]
  );

  const onCreateSprint = async (data: CreateSprintFormValues) => {
    if (!effectiveProjectId || !currentWorkspaceId) return;
    await createMutation.mutateAsync({
      name: data.name,
      goal: data.goal || undefined,
      projectId: effectiveProjectId,
      workspaceId: currentWorkspaceId,
      startDate: data.startDate || undefined,
      endDate: data.endDate || undefined,
    });
    reset();
    setShowCreateForm(false);
  };

  const toggleBacklogTask = (taskId: string) => {
    setSelectedBacklogIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const handleAddToSprint = async () => {
    if (!backlogSprintId || selectedBacklogIds.length === 0) return;
    await addTasksMutation.mutateAsync({
      sprintId: backlogSprintId,
      taskIds: selectedBacklogIds,
    });
    setSelectedBacklogIds([]);
  };

  const activeSprints = sprints?.filter((s) => s.status === 'active') || [];
  const planningSprints = sprints?.filter((s) => s.status === 'planning') || [];
  const completedSprints = sprints?.filter((s) => s.status === 'completed') || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-foreground">Sprints</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Plan iterations and move backlog issues into sprints.
          </p>
        </div>
        <Button size="sm" onClick={() => setShowCreateForm(true)} disabled={!effectiveProjectId}>
          <Plus className="mr-1.5 h-4 w-4" />
          New Sprint
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <span className="shrink-0 text-xs text-muted-foreground">Project:</span>
        <div className="max-w-full overflow-x-auto">
          <div className="inline-flex min-w-max gap-1 rounded-lg bg-secondary/50 p-1">
            {isLoadingProjects ? (
              <span className="px-3 py-1.5 text-xs text-muted-foreground">Loading...</span>
            ) : (
              (projects || []).map((project) => (
                <button
                  key={project._id}
                  type="button"
                  onClick={() => {
                    setSelectedProjectId(project._id);
                    setSelectedBacklogIds([]);
                    setBacklogSprintId('');
                  }}
                  className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    effectiveProjectId === project._id
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {project.name}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {showCreateForm && (
        <div className="rounded-xl border border-border bg-card/50 p-5">
          <h3 className="mb-3 text-sm font-semibold text-foreground">Create Sprint</h3>
          <form onSubmit={handleSubmit(onCreateSprint)} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="sprint-name" className="text-xs">
                  Name
                </Label>
                <Input
                  id="sprint-name"
                  placeholder="e.g. Sprint 1"
                  {...register('name', { required: 'Name is required' })}
                />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="sprint-goal" className="text-xs">
                  Goal (optional)
                </Label>
                <Input id="sprint-goal" placeholder="What to accomplish" {...register('goal')} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sprint-start" className="text-xs">
                  Start date
                </Label>
                <Input id="sprint-start" type="date" {...register('startDate')} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="sprint-end" className="text-xs">
                  End date
                </Label>
                <Input id="sprint-end" type="date" {...register('endDate')} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={createMutation.isPending}>
                {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {isLoadingSprints && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {activeSprints.map((sprint) => (
        <div key={sprint._id} className="rounded-xl border border-primary/30 bg-primary/5 p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">{sprint.name}</h3>
              <span className="rounded-full bg-primary/20 px-2 py-0.5 text-xs font-medium text-primary">
                Active
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => completeMutation.mutate(sprint._id)}
              disabled={completeMutation.isPending}
            >
              <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
              Complete Sprint
            </Button>
          </div>
          {sprint.goal && <p className="mb-3 text-xs text-muted-foreground">{sprint.goal}</p>}
          {analytics && analytics.sprintId === sprint._id && (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                ['Total Tasks', analytics.totalTasks],
                ['Completed', analytics.completedTasks],
                ['Completion', `${analytics.completionRate}%`],
                ['Days Left', analytics.remainingDays],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-lg border border-border bg-background/50 p-3">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="text-lg font-bold text-foreground">{value}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {planningSprints.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Planning
          </h3>
          {planningSprints.map((sprint) => (
            <SprintRow
              key={sprint._id}
              sprint={sprint}
              onStart={() => startMutation.mutate(sprint._id)}
              isStarting={startMutation.isPending}
            />
          ))}
        </div>
      )}

      {effectiveProjectId && (
        <div className="space-y-3 rounded-xl border border-border bg-card/40 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Backlog → Sprint</h3>
              <p className="text-xs text-muted-foreground">
                Select issues without a sprint and add them to a planning/active sprint.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={backlogSprintId || undefined}
                onValueChange={setBacklogSprintId}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Choose sprint" />
                </SelectTrigger>
                <SelectContent>
                  {assignableSprints.map((s) => (
                    <SelectItem key={s._id} value={s._id}>
                      {s.name} ({s.status})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                size="sm"
                disabled={
                  !backlogSprintId ||
                  selectedBacklogIds.length === 0 ||
                  addTasksMutation.isPending
                }
                onClick={() => void handleAddToSprint()}
              >
                {addTasksMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="mr-2 h-4 w-4" />
                )}
                Add {selectedBacklogIds.length || ''} to sprint
              </Button>
            </div>
          </div>

          {isLoadingBacklog ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : backlog.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
              No backlog issues for this project.
            </p>
          ) : (
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
              {backlog.map((task) => {
                const checked = selectedBacklogIds.includes(task._id);
                return (
                  <li key={task._id}>
                    <label className="flex cursor-pointer items-center gap-3 bg-background/30 px-4 py-3 hover:bg-secondary/30">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-border"
                        checked={checked}
                        onChange={() => toggleBacklogTask(task._id)}
                      />
                      <span className="font-mono text-xs text-muted-foreground">
                        #{task.taskNumber ?? '—'}
                      </span>
                      <span className="truncate text-sm text-foreground">{task.title}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {completedSprints.length > 0 && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowCompleted(!showCompleted)}
            className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
          >
            {showCompleted ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
            Completed ({completedSprints.length})
          </button>
          {showCompleted &&
            completedSprints.map((sprint) => <SprintRow key={sprint._id} sprint={sprint} />)}
        </div>
      )}

      {!isLoadingSprints && (!sprints || sprints.length === 0) && effectiveProjectId && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
            <Zap className="h-7 w-7 text-muted-foreground" />
          </div>
          <h2 className="mb-2 text-lg font-semibold text-foreground">No sprints yet</h2>
          <p className="mb-4 max-w-md text-sm text-muted-foreground">
            Create your first sprint to start planning iterations for this project.
          </p>
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            Create First Sprint
          </Button>
        </div>
      )}
    </div>
  );
}

function SprintRow({
  sprint,
  onStart,
  isStarting,
}: {
  sprint: Sprint;
  onStart?: () => void;
  isStarting?: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card/30 p-4 transition-colors hover:bg-card/50">
      <div className="flex items-center gap-3">
        {sprint.status === 'completed' ? (
          <CheckCircle2 className="h-4 w-4 text-green-400" />
        ) : sprint.status === 'planning' ? (
          <Target className="h-4 w-4 text-muted-foreground" />
        ) : (
          <Clock className="h-4 w-4 text-yellow-400" />
        )}
        <div>
          <p className="text-sm font-medium text-foreground">{sprint.name}</p>
          {sprint.goal && <p className="mt-0.5 text-xs text-muted-foreground">{sprint.goal}</p>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {sprint.startDate && (
          <span className="text-xs text-muted-foreground">
            {new Date(sprint.startDate).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
            })}
            {sprint.endDate &&
              ` — ${new Date(sprint.endDate).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}`}
          </span>
        )}
        {sprint.status === 'planning' && onStart && (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs"
            onClick={onStart}
            disabled={isStarting}
          >
            <Play className="mr-1 h-3 w-3" />
            Start
          </Button>
        )}
      </div>
    </div>
  );
}
