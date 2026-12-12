import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { authHeaders, readImageFile } from '../api';

// Page with a simple form to list a new item for neighbours to borrow
function AddItem() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Tools');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Reads a chosen image file from the user's computer and converts it to a data URL
  function handleImageFile(e) {
    readImageFile(e.target.files[0], setImageUrl, setError);
  }

  // Sends the new item data to the backend API
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    try {
      await api.post(
        '/items',
        { title, description, category, imageUrl },
        authHeaders()
      );
      navigate('/my-items');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add item.');
    }
  }

  return (
    <div className="form-box">
      <h2>Add New Item</h2>
      {error && <div className="error-msg">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input
            type="text"
            placeholder="e.g. Cordless Drill"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            placeholder="Describe the item and any useful notes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="Tools">Tools</option>
            <option value="Books">Books</option>
            <option value="Kitchen">Kitchen</option>
            <option value="Sports">Sports</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="form-group">
          <label>Upload Image from Device (optional)</label>
          <input
            type="file"
            accept="image/*"
            className="file-input"
            onChange={handleImageFile}
          />
          <small className="field-hint">Max size 2 MB (JPG, PNG, WEBP)</small>
        </div>

        <div className="form-group">
          <label>Or Paste Image URL (optional)</label>
          <input
            type="text"
            placeholder="https://example.com/photo.jpg"
            value={imageUrl.startsWith('data:') ? '' : imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>

        {imageUrl && (
          <div className="image-preview-box">
            <img src={imageUrl} alt="Item preview" className="image-preview" />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setImageUrl('')}
            >
              Remove Image
            </button>
          </div>
        )}

        <button type="submit" className="btn">
          Add Item
        </button>
      </form>
    </div>
  );
}

export default AddItem;
