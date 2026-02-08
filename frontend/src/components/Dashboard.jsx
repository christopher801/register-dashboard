import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Dashboard({ userRole, onLogout }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        if (userRole === 'admin') {
            fetchUsers();
        }
    }, [userRole]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/auth/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(response.data);
        } catch (err) {
            console.error('Erè nan jwenn itilizatè:', err);
            setMessage('Erè nan chaje itilizatè yo');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Èske w sèten ou vle efase itilizatè sa a?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/auth/users/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessage('Itilizatè efase avèk siksè');
            fetchUsers(); // Rafrechi lis la
        } catch (err) {
            setMessage(err.response?.data?.message || 'Erè nan efase itilizatè');
        }
    };

    const handleUpdateRole = async (userId, newRole) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/auth/users/${userId}/role`, 
                { role: newRole },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setMessage('Role itilizatè modifye avèk siksè');
            fetchUsers(); // Rafrechi lis la
        } catch (err) {
            setMessage(err.response?.data?.message || 'Erè nan modifye role');
        }
    };

    const handleLogout = () => {
        onLogout();
        navigate('/login');
    };

    return (
        <div className="dashboard">
            <nav className="navbar navbar-dark bg-dark">
                <div className="container">
                    <span className="navbar-brand mb-0 h1">
                        Dashboard {userRole === 'admin' ? 'Admin' : 'Itilizatè'}
                    </span>
                    <div className="user-info">
                        <span className="text-light me-3">
                            Byenvini, {user.name} ({userRole})
                        </span>
                        <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
                            Dekonekte
                        </button>
                    </div>
                </div>
            </nav>

            <div className="container mt-4">
                {message && (
                    <div className={`alert ${message.includes('siksè') ? 'alert-success' : 'alert-danger'}`}>
                        {message}
                    </div>
                )}

                {userRole === 'admin' ? (
                    <>
                        <h2>Jesyon Itilizatè</h2>
                        <div className="card">
                            <div className="card-body">
                                {loading ? (
                                    <p>Ap chaje...</p>
                                ) : (
                                    <div className="table-responsive">
                                        <table className="table table-striped">
                                            <thead>
                                                <tr>
                                                    <th>ID</th>
                                                    <th>Non</th>
                                                    <th>Imèl</th>
                                                    <th>Role</th>
                                                    <th>Dat Kreasyon</th>
                                                    <th>Aksyon</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {users.map((userItem) => (
                                                    <tr key={userItem.id}>
                                                        <td>{userItem.id}</td>
                                                        <td>{userItem.name}</td>
                                                        <td>{userItem.email}</td>
                                                        <td>
                                                            <select
                                                                className="form-select form-select-sm"
                                                                value={userItem.role}
                                                                onChange={(e) => 
                                                                    handleUpdateRole(userItem.id, e.target.value)
                                                                }
                                                                disabled={userItem.id === user.id}
                                                            >
                                                                <option value="user">Itilizatè</option>
                                                                <option value="admin">Admin</option>
                                                            </select>
                                                        </td>
                                                        <td>{new Date(userItem.created_at).toLocaleDateString()}</td>
                                                        <td>
                                                            <button
                                                                className="btn btn-danger btn-sm"
                                                                onClick={() => handleDeleteUser(userItem.id)}
                                                                disabled={userItem.id === user.id}
                                                            >
                                                                Efase
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <h2>Byenvini nan Dashboard Ou</h2>
                        <div className="card">
                            <div className="card-body">
                                <h5 className="card-title">Enfòmasyon Kont Ou</h5>
                                <p><strong>Non:</strong> {user.name}</p>
                                <p><strong>Imèl:</strong> {user.email}</p>
                                <p><strong>Role:</strong> {user.role}</p>
                                <p>Ou gen aksè sèlman nan fonksyonalite itilizatè nòmal.</p>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default Dashboard;