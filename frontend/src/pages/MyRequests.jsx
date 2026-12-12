import { useState, useEffect } from 'react';
import api, { authHeaders } from '../api';

// Formats an ISO date string into a readable short date
function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString();
}

// Page showing requests the user made and requests received for their items
function MyRequests() {
  const [madeRequests, setMadeRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [error, setError] = useState('');

  // Loads both made and received borrow requests from the API
  async function loadRequests() {
    try {
      setError('');
      const [mineRes, receivedRes] = await Promise.all([
        api.get('/requests/mine', authHeaders()),
        api.get('/requests/received', authHeaders()),
      ]);
      setMadeRequests(mineRes.data);
      setReceivedRequests(receivedRes.data);
    } catch (err) {
      setError('Could not load requests.');
    }
  }

  useEffect(function () {
    loadRequests();
  }, []);

  // Updates the status of a received request (approved, rejected, or returned)
  async function handleStatusChange(requestId, newStatus) {
    try {
      setError('');
      await api.put(
        '/requests/' + requestId,
        { status: newStatus },
        authHeaders()
      );
      loadRequests();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update request.');
    }
  }

  return (
    <div>
      <h1>My Requests</h1>
      {error && <div className="error-msg">{error}</div>}

      <div className="section-block">
        <h2>Requests I Made</h2>
        {madeRequests.length === 0 ? (
          <p className="empty-state">You have not requested any items yet.</p>
        ) : (
          <div className="request-grid">
            {madeRequests.map((req) => (
              <div className="request-card" key={req._id}>
                <p>
                  <strong>Item:</strong> {req.item ? req.item.title : 'Deleted Item'}
                </p>
                <p>
                  <strong>Owner:</strong> {req.owner ? req.owner.name : 'Unknown'} (
                  {req.owner ? req.owner.neighbourhood : ''})
                </p>
                <p>
                  <strong>Dates:</strong> {formatDate(req.fromDate)} to{' '}
                  {formatDate(req.toDate)}
                </p>
                <p>
                  <strong>Status:</strong>{' '}
                  <span className={`status-badge status-${req.status}`}>
                    {req.status}
                  </span>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="section-block">
        <h2>Requests I Received</h2>
        {receivedRequests.length === 0 ? (
          <p className="empty-state">No neighbours have requested your items yet.</p>
        ) : (
          <div className="request-grid">
            {receivedRequests.map((req) => (
              <div className="request-card" key={req._id}>
                <p>
                  <strong>Item:</strong> {req.item ? req.item.title : 'Deleted Item'}
                </p>
                <p>
                  <strong>Borrower:</strong>{' '}
                  {req.borrower ? req.borrower.name : 'Unknown'} (
                  {req.borrower ? req.borrower.neighbourhood : ''})
                </p>
                <p>
                  <strong>Dates:</strong> {formatDate(req.fromDate)} to{' '}
                  {formatDate(req.toDate)}
                </p>
                <p>
                  <strong>Status:</strong>{' '}
                  <span className={`status-badge status-${req.status}`}>
                    {req.status}
                  </span>
                </p>

                <div className="button-row">
                  {req.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        className="btn"
                        onClick={() => handleStatusChange(req._id, 'approved')}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => handleStatusChange(req._id, 'rejected')}
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {req.status === 'approved' && (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleStatusChange(req._id, 'returned')}
                    >
                      Mark Returned
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyRequests;
