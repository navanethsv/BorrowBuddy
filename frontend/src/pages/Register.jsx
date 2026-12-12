import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

// Registration page for creating a new neighbour account
function Register({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [neighbourhood, setNeighbourhood] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Sends new account details to the API and logs the user in
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    try {
      const response = await api.post('/auth/register', {
        name,
        email,
        password,
        neighbourhood,
      });
      onLogin(response.data.token, response.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    }
  }

  return (
    <div className="form-box">
      <h2>Register</h2>
      {error && <div className="error-msg">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Neighbourhood</label>
          <input
            type="text"
            placeholder="e.g. Oak Street"
            value={neighbourhood}
            onChange={(e) => setNeighbourhood(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn">
          Create Account
        </button>
      </form>

      <p className="form-footer-text">
        Already have an account? <Link to="/login">Login here</Link>
      </p>
    </div>
  );
}

export default Register;
