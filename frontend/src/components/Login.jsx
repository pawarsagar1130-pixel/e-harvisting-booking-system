import React, { useState, useContext } from 'react';
import { AuthContext } from '../App';
import { loginUser, registerUser } from '../api/auth';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [isRegister, setIsRegister] = useState(false);
    const [loginEmail, setLoginEmail] = useState('');
    const [error, setError] = useState('');

    // Registration specific
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [role, setRole] = useState('FARMER');
    const [password, setPassword] = useState('');

    const { setUser } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await loginUser({ email: loginEmail, password });
            const { access, user } = res.data;
            localStorage.setItem('access_token', access);
            localStorage.setItem('user_role', user.role);
            setUser(user);

            if (user.role === 'FARMER') navigate('/farmer');
            else if (user.role === 'PROVIDER') navigate('/provider');
            else navigate('/admin');

        } catch (err) {
            setError('User with this email not found. Please register.');
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await registerUser({
                phone_number: phone, email, first_name: firstName, last_name: lastName, role, password
            });
            setIsRegister(false);
            setError('Registration successful! Please login.');
        } catch (err) {
            const errorMsg = err.response?.data ? JSON.stringify(err.response.data).replace(/[{\"}\[\]]/g, ' ') : 'Registration failed. Check inputs.';
            setError(errorMsg);
        }
    };

    return (
        <div className="container mt-5 fade-in d-flex align-items-center justify-content-center" style={{ minHeight: '80vh' }}>
            <div className="row justify-content-center w-100">
                <div className="col-md-6 col-lg-5">
                    <div className="premium-card p-5">
                        <div className="text-center mb-4">
                            <div className="d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'var(--light-green)', color: 'var(--primary-green)' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" className="bi bi-shield-lock-fill" viewBox="0 0 16 16">
                                    <path fillRule="evenodd" d="M8 0c-.69 0-1.843.265-2.928.56-1.11.3-2.229.655-2.887.87a1.54 1.54 0 0 0-1.044 1.262c-.596 4.477.787 7.795 2.465 9.99a11.777 11.777 0 0 0 2.517 2.453c.386.273.744.482 1.048.625.28.132.581.24.829.24s.548-.108.829-.24a7.159 7.159 0 0 0 1.048-.625 11.775 11.775 0 0 0 2.517-2.453c1.678-2.195 3.061-5.513 2.465-9.99a1.541 1.541 0 0 0-1.044-1.263 62.467 62.467 0 0 0-2.887-.87C9.843.266 8.69 0 8 0m0 5a1.5 1.5 0 0 1 .5 2.915l.385 1.99a.5.5 0 0 1-.491.595h-.788a.5.5 0 0 1-.49-.595l.384-1.99A1.5 1.5 0 0 1 8 5" />
                                </svg>
                            </div>
                            <h3 className="fw-bold text-dark mb-1">
                                {isRegister ? 'Create an Account' : 'Welcome Back'}
                            </h3>
                            <p className="text-muted small">
                                {isRegister ? 'Join Online Harvesting Booking System today.' : 'Enter your credentials to access your account.'}
                            </p>
                        </div>

                        {error && <div className="alert alert-danger">{error}</div>}

                        {!isRegister ? (
                            <form onSubmit={handleLogin}>
                                <div className="mb-3">
                                    <label className="form-label small fw-bold text-muted text-uppercase tracking-wider">Email Address</label>
                                    <input type="email" className="modern-input w-100" placeholder="name@example.com" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} required />
                                </div>
                                <div className="mb-4">
                                    <label className="form-label small fw-bold text-muted text-uppercase tracking-wider">Password</label>
                                    <input type="password" className="modern-input w-100" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
                                </div>
                                <button type="submit" className="btn-gradient w-100 py-2 mb-3">Sign In to Dashboard</button>
                                <div className="text-center border-top pt-3 mt-2">
                                    <span className="text-muted small me-1">Don't have an account?</span>
                                    <a href="#" className="text-primary fw-bold text-decoration-none small" onClick={(e) => { e.preventDefault(); setIsRegister(true); }}>Register Now</a>
                                </div>
                            </form>
                        ) : (
                            <form onSubmit={handleRegister}>
                                <div className="mb-3">
                                    <label className="form-label small fw-bold text-muted text-uppercase tracking-wider">Account Role</label>
                                    <select className="modern-input w-100" value={role} onChange={e => setRole(e.target.value)}>
                                        <option value="FARMER">Farmer</option>
                                        <option value="PROVIDER">Service Provider</option>
                                    </select>
                                </div>
                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <input type="text" className="modern-input w-100" placeholder="First Name" value={firstName} onChange={e => setFirstName(e.target.value)} required />
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <input type="text" className="modern-input w-100" placeholder="Last Name" value={lastName} onChange={e => setLastName(e.target.value)} required />
                                    </div>
                                </div>
                                <div className="mb-3">
                                    <input type="email" className="modern-input w-100" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} required />
                                </div>
                                <div className="mb-3">
                                    <input type="text" className="modern-input w-100" placeholder="Phone Number" value={phone} onChange={e => setPhone(e.target.value)} required />
                                </div>
                                <div className="mb-4">
                                    <input type="password" className="modern-input w-100" placeholder="Create Password" value={password} onChange={e => setPassword(e.target.value)} required />
                                </div>
                                <button type="submit" className="btn-gradient w-100 py-2 mb-3">Complete Registration</button>
                                <div className="text-center border-top pt-3 mt-2">
                                    <span className="text-muted small me-1">Already have an account?</span>
                                    <a href="#" className="text-primary fw-bold text-decoration-none small" onClick={(e) => { e.preventDefault(); setIsRegister(false); }}>Login Here</a>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
