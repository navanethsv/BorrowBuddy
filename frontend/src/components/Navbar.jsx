import { Link, NavLink } from 'react-router-dom';

// Top navigation bar showing different links depending on login state
function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <img src="/logo.svg" alt="BorrowBuddy logo" className="brand-logo" />
          BorrowBuddy
        </Link>

        <div className="nav-links">
          {user ? (
            <>
              <NavLink to="/" end>
                Home
              </NavLink>
              <NavLink to="/add-item">Add Item</NavLink>
              <NavLink to="/my-items">My Items</NavLink>
              <NavLink to="/my-requests">My Requests</NavLink>
              <button type="button" className="btn-link" onClick={onLogout}>
                Logout ({user.name})
              </button>
            </>
          ) : (
            <>
              <NavLink to="/" end>
                Home
              </NavLink>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
