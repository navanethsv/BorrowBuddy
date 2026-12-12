import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { authHeaders } from '../api';

// Shows full details for one item and lets neighbours request to borrow it
function ItemDetails({ user }) {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Loads the selected item from the backend
  useEffect(
    function () {
      async function fetchItem() {
        try {
          setLoading(true);
          const response = await api.get('/items/' + id);
          setItem(response.data);
        } catch (err) {
          setError('Could not load item details.');
        } finally {
          setLoading(false);
        }
      }

      fetchItem();
    },
    [id]
  );

  // Submits a borrow request for the selected dates
  async function handleRequest(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.post(
        '/requests',
        { itemId: id, fromDate, toDate },
        authHeaders()
      );
      setSuccess('Borrow request sent to the owner!');
      setFromDate('');
      setToDate('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send request.');
    }
  }

  if (loading) return <p>Loading item...</p>;
  if (!item) return <div className="error-msg">{error || 'Item not found.'}</div>;

  const isOwner = user && item.owner && user.id === item.owner._id;

  return (
    <div className="details-box">
      <Link to="/" className="btn btn-secondary details-back-btn">
        Back to Home
      </Link>

      <h1>{item.title}</h1>

      <div className={item.imageUrl ? 'details-layout' : ''}>
        {item.imageUrl && (
          <img src={item.imageUrl} alt={item.title} className="details-img" />
        )}

        <div>
          <p>
            <strong>Category:</strong> {item.category}
          </p>
          <p>
            <strong>Description:</strong> {item.description}
          </p>
          <p>
            <strong>Owner:</strong> {item.owner ? item.owner.name : 'Unknown'} (
            {item.owner ? item.owner.neighbourhood : ''})
          </p>
          <p>
            <strong>Status:</strong>{' '}
            <span
              className={
                item.isAvailable ? 'badge badge-available' : 'badge badge-borrowed'
              }
            >
              {item.isAvailable ? 'Available' : 'Currently Borrowed'}
            </span>
          </p>
        </div>
      </div>

      <hr className="details-divider" />

      <h3>Request to Borrow</h3>

      {error && <div className="error-msg">{error}</div>}
      {success && <div className="success-msg">{success}</div>}

      {!user ? (
        <p>
          Please <Link to="/login">log in</Link> to request this item.
        </p>
      ) : isOwner ? (
        <p>This is your own item.</p>
      ) : !item.isAvailable ? (
        <p>This item is currently borrowed by someone else.</p>
      ) : (
        <form onSubmit={handleRequest} className="borrow-form">
          <div className="form-group">
            <label>From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn">
            Request to Borrow
          </button>
        </form>
      )}
    </div>
  );
}

export default ItemDetails;
