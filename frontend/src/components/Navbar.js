import React from 'react';
import { useNavigate } from 'react-router-dom';

function Navbar({ setIsLoggedIn }) {
  const navigate = useNavigate();
  const email = localStorage.getItem('user_email');

  const logout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <h2>Last Mile Delivery</h2>
      <div>
        <span style={{marginRight: '20px'}}>{email}</span>
        <button onClick={logout}>Wyloguj</button>
      </div>
    </nav>
  );
}

export default Navbar;