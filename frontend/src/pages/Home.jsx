import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

// Home page showing all items with search and category filtering
function Home() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Loads items from the backend whenever search or category changes
  useEffect(
    function () {
      async function fetchItems() {
        try {
          setLoading(true);
          setError('');
          const response = await api.get('/items', {
            params: { search, category },
          });
          setItems(response.data);
        } catch (err) {
          setError('Could not load items. Please make sure the server is running.');
        } finally {
          setLoading(false);
        }
      }

      fetchItems();
    },
    [search, category]
  );

  return (
    <div>
      <section className="page-hero">
        <div className="hero-title-row">
          <img src="/logo.svg" alt="BorrowBuddy logo" className="hero-logo" />
          <div>
            <span className="hero-site-name">BorrowBuddy</span>
            <h1>Neighbourhood Items</h1>
          </div>
        </div>

        <div className="filter-bar">
          <input
            type="text"
            placeholder="Search items by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="All">All Categories</option>
            <option value="Tools">Tools</option>
            <option value="Books">Books</option>
            <option value="Kitchen">Kitchen</option>
            <option value="Sports">Sports</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </section>

      {error && <div className="error-msg">{error}</div>}
      {loading && <p>Loading items...</p>}

      {!loading && !error && items.length === 0 && (
        <p className="empty-state">
          No items found. Try changing your search or add a new item!
        </p>
      )}

      <div className="card-grid">
        {items.map((item) => (
          <div className="card" key={item._id}>
            <div>
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.title} />
              ) : (
                <img
                  src="https://via.placeholder.com/400x250?text=No+Image"
                  alt="Placeholder"
                />
              )}
              <h3>{item.title}</h3>
              <p>
                <strong>Category:</strong> {item.category}
              </p>
              <p>
                <strong>Owner:</strong> {item.owner ? item.owner.name : 'Unknown'} (
                {item.owner ? item.owner.neighbourhood : ''})
              </p>
              <span
                className={
                  item.isAvailable
                    ? 'badge badge-available'
                    : 'badge badge-borrowed'
                }
              >
                {item.isAvailable ? 'Available' : 'Borrowed'}
              </span>
            </div>

            <Link to={`/items/${item._id}`} className="btn">
              View Details
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Home;
