import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
    const { login, register, demoLogin } = useAuth();
    const [isRegister, setIsRegister] = useState(false);
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        workspaceName: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isRegister) {
                await register(form.name, form.email, form.password, form.workspaceName);
            } else {
                await login(form.email, form.password);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleDemo = async () => {
        setError('');
        setLoading(true);
        try {
            await demoLogin();
        } catch (err) {
            setError(err.response?.data?.message || 'Demo login failed.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <div className="mb-6 text-center">
                    <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
                        T
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">TeamSync</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Multi-Tenant Team Collaboration &amp; Kanban SaaS
                    </p>
                </div>

                <button
                    onClick={handleDemo}
                    disabled={loading}
                    className="mb-5 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
                >
                    Try Live Demo (Admin)
                </button>

                <div className="relative mb-5">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white px-2 text-slate-400">Or continue with email</span>
                    </div>
                </div>

                {error && (
                    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                    {isRegister && (
                        <>
                            <input
                                type="text"
                                required
                                placeholder="Full Name"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                            />
                            <input
                                type="text"
                                required
                                placeholder="Workspace Name (e.g. Acme Engineering)"
                                value={form.workspaceName}
                                onChange={(e) => setForm({ ...form, workspaceName: e.target.value })}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                            />
                        </>
                    )}

                    <input
                        type="email"
                        required
                        placeholder="Email address"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />

                    <input
                        type="password"
                        required
                        placeholder="Password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg border border-slate-300 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                    >
                        {loading
                            ? 'Please wait...'
                            : isRegister
                                ? 'Create Workspace & Account'
                                : 'Sign In'}
                    </button>
                </form>

                <p className="mt-5 text-center text-xs text-slate-500">
                    {isRegister ? 'Already have a workspace?' : 'Need a new workspace?'}{' '}
                    <button
                        type="button"
                        onClick={() => {
                            setIsRegister(!isRegister);
                            setError('');
                        }}
                        className="font-semibold text-indigo-600 hover:underline"
                    >
                        {isRegister ? 'Sign in' : 'Create one'}
                    </button>
                </p>
            </div>
        </div>
    );
}