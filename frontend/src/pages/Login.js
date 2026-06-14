import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

function Login({ setIsLoggedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await authAPI.login(email, password);
      const { access_token, courier_id, email: userEmail } = response.data;

      localStorage.setItem('token', access_token);
      localStorage.setItem('courier_id', courier_id);
      localStorage.setItem('user_email', userEmail);

      setIsLoggedIn(true);
      navigate('/dashboard');
    } catch (err) {
      setError('Nieprawidlowy email lub haslo');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2>Last Mile Delivery</h2>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="kurier@test.com"
            />
          </div>
          <div className="form-group">
            <label>Haslo</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="haslo123"
            />
          </div>
          <button type="submit" className="login-btn">Zaloguj</button>
        </form>
        <p style={{textAlign: 'center', marginTop: '20px', color: '#666'}}>
          Dane testowe: kurier@test.com / haslo123
        </p>
      </div>
    </div>
  );
}

export default Login;