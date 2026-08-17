import React from 'react';
import { Plus, CheckSquare } from 'lucide-react';
import { Task } from '../../types';
import { EmptyState } from '../ui/EmptyState';

interface TasksListProps {
  tasks: Task[];
  onToggleTask: (task: Task) => void;
  onOpenCreateTask: () => void;
  loading?: boolean;
}

export const TasksList: React.FC<TasksListProps> = ({
  tasks,
  onToggleTask,
  onOpenCreateTask,
  loading = false,
}) => {
  const pendingTasks = tasks.filter((t) => t.status !== 'completed');

  return (
    <div id="dashboard-tasks-list" className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Sleek Header */}
      <div className="p-5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <h3 className="font-bold text-gray-800 text-sm">Tasks Due Today</h3>
        <div className="flex items-center space-x-2">
          <span className="text-xs bg-indigo-100 text-indigo-700 font-semibold px-2 py-0.5 rounded-full">
            {pendingTasks.length} Pending
          </span>
          <button
            id="btn-card-create-task"
            onClick={onOpenCreateTask}
            className="p-1 rounded-md text-gray-400 hover:text-indigo-600 hover:bg-white transition-colors cursor-pointer"
            title="Create Task"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Task Rows */}
      <div className="p-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center p-3 rounded-lg border border-gray-100 animate-pulse">
                <div className="w-4 h-4 rounded bg-gray-200 mr-3" />
                <div className="flex-1 space-y-1">
                  <div className="h-3.5 bg-gray-100 rounded w-2/3" />
                  <div className="h-2.5 bg-gray-100 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="py-4">
            <EmptyState
              icon={CheckSquare}
              title="No tasks due today"
              description="Keep your sales pipeline moving by adding follow-up calls and client reminders."
              actionLabel="+ Create Task"
              onAction={onOpenCreateTask}
            />
          </div>
        ) : (
          <div className="space-y-2.5">
            {tasks.slice(0, 6).map((task) => {
              const isDone = task.status === 'completed';
              return (
                <div
                  key={task.id}
                  id={`task-item-${task.id}`}
                  className={`flex items-center p-3 rounded-lg border transition-colors ${
                    isDone
                      ? 'border-gray-100 bg-gray-50/40 opacity-70'
                      : 'border-gray-100 hover:border-indigo-100 bg-white'
                  }`}
                >
                  <input
                    id={`task-checkbox-${task.id}`}
                    type="checkbox"
                    checked={isDone}
                    onChange={() => onToggleTask(task)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 mr-3 h-4 w-4 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        isDone ? 'line-through text-gray-400' : 'text-gray-800'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-gray-400 truncate mt-0.5">
                      {task.dueDate ? `Due: ${task.dueDate}` : 'Today'}
                      {task.contactName && ` • ${task.contactName}`}
                    </p>
                  </div>
                  {task.priority === 'high' && (
                    <span className="text-[10px] uppercase font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100 shrink-0 ml-2">
                      High
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
