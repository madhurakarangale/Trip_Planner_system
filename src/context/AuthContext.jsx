import React, { createContext, useContext, useState, useEffect } from 'react';
import { getLocalDB, saveLocalDB } from '../services/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('tp_user') || 'null'));
  const [token, setToken] = useState(localStorage.getItem('tp_token') || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (token) {
      fetchUserProfile(token);
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUserProfile = async (authToken) => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${authToken}` },
      });

      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
        localStorage.setItem('tp_user', JSON.stringify(userData));
      } else {
        // Fallback for static environments
        const cachedUser = localStorage.getItem('tp_user');
        if (cachedUser) {
          setUser(JSON.parse(cachedUser));
        } else {
          logout();
        }
      }
    } catch (err) {
      const cachedUser = localStorage.getItem('tp_user');
      if (cachedUser) {
        setUser(JSON.parse(cachedUser));
      } else {
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setError(null);
    try {
      // Try backend REST endpoint
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('tp_token', data.token);
        localStorage.setItem('tp_user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        return data.user;
      }
    } catch (err) {
      // Offline / Static fallback
    }

    // Static fallback authentication logic
    const db = getLocalDB();
    const foundUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!foundUser || (foundUser.password !== password && foundUser.plainPassword !== password)) {
      throw new Error('Invalid email or password.');
    }

    const { password: _, ...safeUser } = foundUser;
    const fakeToken = `mock-jwt-token-${Date.now()}`;
    localStorage.setItem('tp_token', fakeToken);
    localStorage.setItem('tp_user', JSON.stringify(safeUser));
    setToken(fakeToken);
    setUser(safeUser);
    return safeUser;
  };

  const register = async (name, email, password, role = 'traveler') => {
    setError(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role }),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('tp_token', data.token);
        localStorage.setItem('tp_user', JSON.stringify(data.user));
        setToken(data.token);
        setUser(data.user);
        return data.user;
      }
    } catch (err) {
      // Offline fallback
    }

    // Static fallback registration logic
    const db = getLocalDB();
    if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('User with this email already exists.');
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name,
      email: email.toLowerCase(),
      password,
      role: role === 'admin' ? 'admin' : 'traveler',
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    saveLocalDB(db);

    const { password: _, ...safeUser } = newUser;
    const fakeToken = `mock-jwt-token-${Date.now()}`;
    localStorage.setItem('tp_token', fakeToken);
    localStorage.setItem('tp_user', JSON.stringify(safeUser));
    setToken(fakeToken);
    setUser(safeUser);
    return safeUser;
  };

  const logout = () => {
    localStorage.removeItem('tp_token');
    localStorage.removeItem('tp_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, error, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
