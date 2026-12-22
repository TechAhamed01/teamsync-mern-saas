import TaskCard from './TaskCard';

const COLUMNS = [
    { key: 'todo', title: 'To Do', dot: 'bg-amber-500' },
    { key: 'in_progress', title: 'In Progress', dot: 'bg-blue-500' },
    { key: 'done', title: 'Done', dot: 'bg-emerald-500' },
];

export default function KanbanBoard({ tasks, isAdmin, onStatusChange, onDelete }) {
    return (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {COLUMNS.map((col) => {
                const columnTasks = tasks.filter((task) => task.status === col.key);

                return (
                    <div
                        key={col.key}
                        className="flex min-h-[380px] flex-col rounded-xl border border-slate-200 bg-slate-100/70 p-3.5"
                    >
                        <div className="mb-3 flex items-center justify-between px-1">
                            <div className="flex items-center gap-2">
                                <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                                <h3 className="text-sm font-semibold text-slate-800">{col.title}</h3>
                            </div>
                            <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 shadow-sm">
                                {columnTasks.length}
                            </span>
                        </div>

                        <div className="flex flex-1 flex-col gap-3">
                            {columnTasks.length === 0 ? (
                                <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-400">
                                    No tasks in {col.title}
                                </div>
                            ) : (
                                columnTasks.map((task) => (
                                    <TaskCard
                                        key={task._id}
                                        task={task}
                                        isAdmin={isAdmin}
                                        onStatusChange={onStatusChange}
                                        onDelete={onDelete}
                                    />
                                ))
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}