import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api, { authHeaders, readImageFile } from '../api';

// Page showing items listed by the logged-in user with Edit and Delete options
function MyItems({ user }) {
  const [items, setItems] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState('Tools');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [error, setError] = useState('');

  // Loads all items and keeps only the ones owned by the current user
  async function loadMyItems() {
    try {
      setError('');
      const response = await api.get('/items');
      const ownItems = response.data.filter(
        (item) => item.owner && user && item.owner._id === user.id
      );
      setItems(ownItems);
    } catch (err) {
      setError('Could not load your items.');
    }
  }

  useEffect(function () {
    loadMyItems();
  }, []);

  // Opens the edit form for the selected item
  function startEdit(item) {
    setEditingId(item._id);
    setEditTitle(item.title);
    setEditDescription(item.description);
    setEditCategory(item.category);
    setEditImageUrl(item.imageUrl || '');
  }

  // Reads a chosen image file from the user's computer for the edited item
  function handleEditImageFile(e) {
    readImageFile(e.target.files[0], setEditImageUrl, setError);
  }

  // Saves the edited item fields to the backend
  async function handleUpdate(e) {
    e.preventDefault();
    setError('');

    try {
      await api.put(
        '/items/' + editingId,
        {
          title: editTitle,
          description: editDescription,
          category: editCategory,
          imageUrl: editImageUrl,
        },
        authHeaders()
      );
      setEditingId(null);
      loadMyItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update item.');
    }
  }

  // Deletes the selected item after confirmation
  async function handleDelete(itemId) {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return;
    }

    try {
      await api.delete('/items/' + itemId, authHeaders());
      loadMyItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete item.');
    }
  }

  return (
    <div>
      <h1>My Listed Items</h1>

      {error && <div className="error-msg">{error}</div>}

      {editingId && (
        <div className="form-box" style={{ marginBottom: '24px' }}>
          <h3>Edit Item</h3>
          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value)}
              >
                <option value="Tools">Tools</option>
                <option value="Books">Books</option>
                <option value="Kitchen">Kitchen</option>
                <option value="Sports">Sports</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Upload New Image (optional)</label>
              <input
                type="file"
                accept="image/*"
                className="file-input"
                onChange={handleEditImageFile}
              />
            </div>

            <div className="form-group">
              <label>Or Image URL</label>
              <input
                type="text"
                value={editImageUrl.startsWith('data:') ? '' : editImageUrl}
                onChange={(e) => setEditImageUrl(e.target.value)}
              />
            </div>

            {editImageUrl && (
              <div className="image-preview-box">
                <img src={editImageUrl} alt="Edit preview" className="image-preview" />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditImageUrl('')}
                >
                  Remove Image
                </button>
              </div>
            )}

            <div className="button-row">
              <button type="submit" className="btn">
                Save Changes
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setEditingId(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {items.length === 0 ? (
        <p className="empty-state">
          You have not listed any items yet. <Link to="/add-item">Add one now!</Link>
        </p>
      ) : (
        <div className="card-grid">
          {items.map((item) => (
            <div className="card" key={item._id}>
              <div>
                <h3>{item.title}</h3>
                <p>
                  <strong>Category:</strong> {item.category}
                </p>
                <p>{item.description}</p>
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

              <div className="button-row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => startEdit(item)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleDelete(item._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyItems;
