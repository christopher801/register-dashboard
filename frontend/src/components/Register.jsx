import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Register() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Verifye modpas yo
        if (formData.password !== formData.confirmPassword) {
            setError('Modpas yo pa matche');
            return;
        }

        if (formData.password.length < 6) {
            setError('Modpas la dwe gen omwen 6 karaktè');
            return;
        }

        setLoading(true);

        try {
            const { confirmPassword, ...submitData } = formData;
            await axios.post('http://localhost:5000/api/auth/register', submitData);
            
            setSuccess('Kont kreye avèk siksè! Ou ka konekte kounye a.');
            
            // Vide fòm nan
            setFormData({
                name: '',
                email: '',
                password: '',
                confirmPassword: ''
            });
            
            // Redireksyon apre 2 segond
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Erè nan enskripsyon');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Enskri</h2>
                <form onSubmit={handleSubmit}>
                    {error && <div className="alert alert-danger">{error}</div>}
                    {success && <div className="alert alert-success">{success}</div>}
                    
                    <div className="form-group">
                        <label>Non Konplè</label>
                        <input
                            type="text"
                            name="name"
                            className="form-control"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            placeholder="Antre non ou"
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Imèl</label>
                        <input
                            type="email"
                            name="email"
                            className="form-control"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            placeholder="Antre imèl ou"
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Modpas</label>
                        <input
                            type="password"
                            name="password"
                            className="form-control"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            placeholder="Antre yon modpas"
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Konfime Modpas</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            className="form-control"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                            placeholder="Antre modpas la ankò"
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        className="btn btn-success btn-block"
                        disabled={loading}
                    >
                        {loading ? 'Ap enskri...' : 'Enskri'}
                    </button>
                </form>
                
                <div className="auth-links">
                    <p>Ou deja gen kont? <a href="/login">Konekte isit la</a></p>
                </div>
            </div>
        </div>
    );
}

export default Register;