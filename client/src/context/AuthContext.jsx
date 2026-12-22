import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => localStorage.getItem('teamsync_token'));
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('teamsync_user');
        return saved ? JSON.parse(saved) : null;
    });

    const saveSession = (newToken, newUser) => {
        localStorage.setItem('teamsync_token', newToken);
        localStorage.setItem('teamsync_user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
    };

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        saveSession(data.token, data.user);
    };

    const register = async (name, email, password, workspaceName) => {
        const { data } = await api.post('/auth/register', {
            name,
            email,
            password,
            workspaceName,
        });
        saveSession(data.token, data.user);
    };

    const demoLogin = async () => {
        const { data } = await api.post('/auth/demo');
        saveSession(data.token, data.user);
    };

    const logout = () => {
        localStorage.removeItem('teamsync_token');
        localStorage.removeItem('teamsync_user');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ token, user, login, register, demoLogin, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);