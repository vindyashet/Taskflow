import React from 'react';

const TaskCard = ({ task, onEdit, onDelete }) => {
  // Status badge config
  const statusConfig = {
    'Pending': {
      bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
      dot: 'bg-amber-400'
    },
    'In Progress': {
      bg: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
      dot: 'bg-blue-400'
    },
    'Completed': {
      bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
      dot: 'bg-emerald-400'
    }
  };

  const status = statusConfig[task.status] || statusConfig['Pending'];

  // Date formatter
  const formatDueDate = (dateString) => {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'No due date';
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="glass-card glass-card-hover rounded-xl p-5 border border-slate-800 flex flex-col justify-between h-full animate-fade-in">
      <div>
        {/* Title and Status Badge */}
        <div className="flex items-start justify-between mb-3 space-x-2">
          <h4 className="font-semibold text-slate-200 text-base line-clamp-1 group-hover:text-white">
            {task.title}
          </h4>
          <span className={`flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${status.bg} flex-shrink-0`}>
            <span className={`w-1.5 h-1.5 rounded-full ${status.dot} mr-1.5`}></span>
            {task.status}
          </span>
        </div>

        {/* Description */}
        <p className="text-slate-400 text-sm mb-4 line-clamp-3 leading-relaxed whitespace-pre-line">
          {task.description || <span className="italic text-slate-600">No description provided</span>}
        </p>
      </div>

      <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between text-xs">
        {/* Due Date Indicator */}
        <div className="flex items-center text-slate-500">
          <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className={task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'Completed' ? 'text-rose-400 font-medium' : ''}>
            {formatDueDate(task.dueDate)}
          </span>
        </div>

        {/* Edit and Delete Actions */}
        <div className="flex items-center space-x-1">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-md text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-colors"
            title="Edit Task"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          
          <button
            onClick={() => onDelete(task.id || task._id)}
            className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Delete Task"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
