import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userRole, setUserRole] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('userRole');
        if (token) {
            setIsAuthenticated(true);
            setUserRole(role || '');
        }
    }, []);

    const handleLogin = (token, role) => {
        localStorage.setItem('token', token);
        localStorage.setItem('userRole', role);
        setIsAuthenticated(true);
        setUserRole(role);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        setIsAuthenticated(false);
        setUserRole('');
    };

    return (
        <Router>
            <div className="app">
                <Routes>
                    <Route path="/" element={
                        isAuthenticated ? 
                        <Navigate to={userRole === 'admin' ? "/admin" : "/dashboard"} /> : 
                        <Navigate to="/login" />
                    } />
                    <Route path="/login" element={
                        isAuthenticated ? 
                        <Navigate to={userRole === 'admin' ? "/admin" : "/dashboard"} /> : 
                        <Login onLogin={handleLogin} />
                    } />
                    <Route path="/register" element={
                        isAuthenticated ? 
                        <Navigate to={userRole === 'admin' ? "/admin" : "/dashboard"} /> : 
                        <Register />
                    } />
                    <Route path="/dashboard" element={
                        isAuthenticated ? 
                        <Dashboard userRole={userRole} onLogout={handleLogout} /> : 
                        <Navigate to="/login" />
                    } />
                    <Route path="/admin" element={
                        isAuthenticated && userRole === 'admin' ? 
                        <Dashboard userRole={userRole} onLogout={handleLogout} /> : 
                        <Navigate to="/dashboard" />
                    } />
                </Routes>
            </div>
        </Router>
    );
}

export default App;