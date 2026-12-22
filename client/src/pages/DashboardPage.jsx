import { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AnalyticsStrip from '../components/AnalyticsStrip';
import KanbanBoard from '../components/KanbanBoard';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function DashboardPage() {
    const { user, token, logout } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [analytics, setAnalytics] = useState({ total: 0, byStatus: {}, byPriority: {} });
    const [showModal, setShowModal] = useState(false);
    const [newTask, setNewTask] = useState({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
    });
    const [loading, setLoading] = useState(true);

    const fetchAnalytics = useCallback(async () => {
        try {
            const { data } = await api.get('/tasks/analytics');
            setAnalytics(data);
        } catch (error) {
            console.error('Failed to fetch analytics:', error);
        }
    }, []);

    const fetchTasks = useCallback(async () => {
        try {
            const { data } = await api.get('/tasks');
            setTasks(data);
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    // Initial data load
    useEffect(() => {
        fetchTasks();
        fetchAnalytics();
    }, [fetchTasks, fetchAnalytics]);

    // Real-time Socket.IO room subscription scoped to user's workspaceId
    useEffect(() => {
        if (!token) return;

        const socket = io(SOCKET_URL, {
            auth: { token },
        });

        socket.on('task:created', (createdTask) => {
            setTasks((prev) => {
                if (prev.some((t) => t._id === createdTask._id)) return prev;
                return [createdTask, ...prev];
            });
            fetchAnalytics();
        });

        socket.on('task:updated', (updatedTask) => {
            setTasks((prev) =>
                prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
            );
            fetchAnalytics();
        });

        socket.on('task:deleted', ({ id }) => {
            setTasks((prev) => prev.filter((t) => t._id !== id));
            fetchAnalytics();
        });

        return () => {
            socket.disconnect();
        };
    }, [token, fetchAnalytics]);

    const handleCreateTask = async (e) => {
        e.preventDefault();
        if (!newTask.title.trim()) return;

        try {
            await api.post('/tasks', newTask);
            setNewTask({ title: '', description: '', status: 'todo', priority: 'medium' });
            setShowModal(false);
        } catch (error) {
            console.error('Create task error:', error);
        }
    };

    const handleStatusChange = async (taskId, newStatus) => {
        try {
            await api.patch(`/tasks/${taskId}`, { status: newStatus });
        } catch (error) {
            console.error('Update status error:', error);
        }
    };

    const handleDeleteTask = async (taskId) => {
        try {
            await api.delete(`/tasks/${taskId}`);
        } catch (error) {
            console.error('Delete task error:', error);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Top Bar */}
            <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
                            T
                        </div>
                        <div>
                            <h1 className="text-sm font-bold text-slate-900">
                                {user?.workspaceName || 'TeamSync Workspace'}
                            </h1>
                            <p className="text-[11px] text-slate-500">
                                {user?.name} ·{' '}
                                <span className="font-semibold uppercase text-indigo-600">
                                    {user?.role}
                                </span>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <button
                            onClick={() => setShowModal(true)}
                            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
                        >
                            + New Task
                        </button>
                        <button
                            onClick={logout}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
                <AnalyticsStrip analytics={analytics} />

                {loading ? (
                    <div className="py-16 text-center text-sm text-slate-500">
                        Loading workspace board...
                    </div>
                ) : (
                    <KanbanBoard
                        tasks={tasks}
                        isAdmin={user?.role === 'admin'}
                        onStatusChange={handleStatusChange}
                        onDelete={handleDeleteTask}
                    />
                )}
            </main>

            {/* New Task Modal */}
            {showModal && (
                <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-900/40 px-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                        <h2 className="text-lg font-bold text-slate-900">Create New Task</h2>
                        <form onSubmit={handleCreateTask} className="mt-4 space-y-3.5">
                            <input
                                type="text"
                                required
                                placeholder="Task title"
                                value={newTask.title}
                                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                            />
                            <textarea
                                rows={3}
                                placeholder="Description (optional)"
                                value={newTask.description}
                                onChange={(e) =>
                                    setNewTask({ ...newTask, description: e.target.value })
                                }
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <select
                                    value={newTask.status}
                                    onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                                >
                                    <option value="todo">To Do</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="done">Done</option>
                                </select>
                                <select
                                    value={newTask.priority}
                                    onChange={(e) =>
                                        setNewTask({ ...newTask, priority: e.target.value })
                                    }
                                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                                >
                                    <option value="low">Low Priority</option>
                                    <option value="medium">Medium Priority</option>
                                    <option value="high">High Priority</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                                >
                                    Create Task
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}