const PRIORITY_STYLES = {
    high: 'bg-red-50 text-red-700 border-red-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    low: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function TaskCard({ task, isAdmin, onStatusChange, onDelete }) {
    const priorityClass = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;

    return (
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-sm transition hover:border-slate-300">
            <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-900">{task.title}</h4>
                <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${priorityClass}`}
                >
                    {task.priority}
                </span>
            </div>

            {task.description && (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {task.description}
                </p>
            )}

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                <select
                    value={task.status}
                    onChange={(e) => onStatusChange(task._id, e.target.value)}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                </select>

                {isAdmin && (
                    <button
                        onClick={() => onDelete(task._id)}
                        className="rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                        Delete
                    </button>
                )}
            </div>
        </div>
    );
}