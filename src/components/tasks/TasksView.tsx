import React, { useState } from 'react';
import { CheckSquare, Plus, Circle, CheckCircle2, Trash2, Clock } from 'lucide-react';
import { Task } from '../../types';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { toggleTaskStatus, deleteTask } from '../../services/crm/crmService';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';

interface TasksViewProps {
  tasks: Task[];
  onOpenCreateTask: () => void;
  onRefresh: () => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onOpenCreateTask,
  onRefresh,
}) => {
  const { profile } = useAuth();
  const { success, error: notifyError } = useNotification();
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const handleToggle = async (task: Task) => {
    if (!profile) return;
    try {
      const nextStatus = await toggleTaskStatus(task.id, task.status, task.title, profile);
      success(`Task marked as ${nextStatus}`);
      onRefresh();
    } catch (err) {
      notifyError('Failed to toggle task status');
    }
  };

  const handleDelete = async (task: Task) => {
    try {
      await deleteTask(task.id);
      success(`Task deleted`);
      onRefresh();
    } catch (err) {
      notifyError('Failed to delete task');
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'pending') return t.status !== 'completed';
    if (filter === 'completed') return t.status === 'completed';
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-1.5">
          {(['all', 'pending', 'completed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium capitalize transition-colors cursor-pointer ${
                filter === st
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <Button size="sm" onClick={onOpenCreateTask} leftIcon={<Plus className="w-3.5 h-3.5" />}>
          Create Task
        </Button>
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks due today"
          description="Create actionable items to keep your team aligned and deals moving forward."
          actionLabel="+ Add New Task"
          onAction={onOpenCreateTask}
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks match this filter"
          description="Try selecting a different filter above."
          actionLabel="+ Add New Task"
          onAction={onOpenCreateTask}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs divide-y divide-slate-100">
          {filteredTasks.map((task) => {
            const isDone = task.status === 'completed';
            return (
              <div
                key={task.id}
                className="p-4 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    onClick={() => handleToggle(task)}
                    className="mt-0.5 text-slate-400 hover:text-indigo-600 cursor-pointer"
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-50" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                  <div>
                    <h4
                      className={`text-sm font-semibold ${
                        isDone ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {task.title}
                    </h4>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                      {task.dueDate && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          Due: {task.dueDate}
                        </span>
                      )}
                      {task.contactName && <span>• Client: {task.contactName}</span>}
                    </div>
                    {task.notes && (
                      <p className="text-xs text-slate-600 mt-1.5 bg-slate-50 p-2 rounded border border-slate-200/60 max-w-lg">
                        {task.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <Badge variant={task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'default'}>
                    {task.priority.toUpperCase()}
                  </Badge>
                  <button
                    onClick={() => handleDelete(task)}
                    className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 cursor-pointer"
                    title="Delete task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
