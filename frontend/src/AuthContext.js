import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000';
const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => localStorage.getItem('authToken') || '');
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('authUser')) || null;
        } catch {
            return null;
        }
    });
    const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem('authToken')));

    const saveSession = useCallback((newToken, newUser) => {
        setToken(newToken);
        setUser(newUser);
        localStorage.setItem('authToken', newToken);
        localStorage.setItem('authUser', JSON.stringify(newUser));
    }, []);

    const logout = useCallback(() => {
        setToken('');
        setUser(null);
        localStorage.removeItem('authToken');
        localStorage.removeItem('authUser');
    }, []);

    // Verify stored token on mount
    useEffect(() => {
        if (!token) {
            setAuthLoading(false);
            return;
        }

        let cancelled = false;
        axios.get(`${API_BASE}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then((res) => {
                if (!cancelled && res.data?.user) {
                    setUser(res.data.user);
                    localStorage.setItem('authUser', JSON.stringify(res.data.user));
                }
            })
            .catch((err) => {
                if (!cancelled && (err.response?.status === 401 || err.response?.status === 404)) {
                    logout();
                }
            })
            .finally(() => {
                if (!cancelled) setAuthLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [token, logout]);

    const login = async (email, password) => {
        const res = await axios.post(`${API_BASE}/auth/login`, { email, password });
        saveSession(res.data.token, res.data.user);
        return res.data;
    };

    const register = async (payload) => {
        const res = await axios.post(`${API_BASE}/auth/register`, payload);
        saveSession(res.data.token, res.data.user);
        return res.data;
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            authLoading,
            isAuthenticated: Boolean(user && token),
            login,
            register,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
};
