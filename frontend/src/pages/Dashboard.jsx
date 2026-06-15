import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { urlAPI } from '../services/api';

function Dashboard() {
  const [urls, setUrls] = useState([]);
  const [stats, setStats] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [qrCodes, setQrCodes] = useState({});
  const [formData, setFormData] = useState({
    originalUrl: '',
    customAlias: '',
    expiryDate: ''
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchQRCode = async (urlId) => {
    try {
      const response = await urlAPI.getQRCode(urlId);
      setQrCodes(prev => ({ ...prev, [urlId]: response.data.qrCode }));
    } catch (error) {
      console.error('Error fetching QR code:', error);
    }
  };

  const fetchData = async () => {
    try {
      const [urlsRes, statsRes] = await Promise.all([
        urlAPI.getAll(),
        urlAPI.getStats()
      ]);
      setUrls(urlsRes.data.urls);
      setStats(statsRes.data.stats);
      
      // Fetch QR codes for all URLs
      urlsRes.data.urls.forEach(url => {
        fetchQRCode(url.id);
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await urlAPI.create(formData);
      setShowModal(false);
      setFormData({ originalUrl: '', customAlias: '', expiryDate: '' });
      fetchData();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to create URL');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this URL?')) return;

    try {
      await urlAPI.delete(id);
      fetchData();
    } catch (error) {
      alert('Failed to delete URL');
    }
  };

  const handleCopy = (shortUrl) => {
    navigator.clipboard.writeText(shortUrl);
    alert('URL copied to clipboard!');
  };

  const handleDownloadQR = (urlId) => {
    const qrCode = qrCodes[urlId];
    if (qrCode) {
      const link = document.createElement('a');
      link.href = qrCode;
      link.download = `qrcode-${urlId}.png`;
      link.click();
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen bg-black text-white">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center shadow-lg shadow-red-600/50">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-white">LinkForge</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-300">{user?.name}</span>
              <button
                onClick={handleLogout}
                className="text-red-500 hover:text-red-400 font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-gray-400 text-sm">Total URLs</h3>
              <p className="text-3xl font-bold text-white">{stats.totalUrls}</p>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-gray-400 text-sm">Total Clicks</h3>
              <p className="text-3xl font-bold text-red-500">{stats.totalClicks}</p>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-gray-400 text-sm">Active URLs</h3>
              <p className="text-3xl font-bold text-green-500">{stats.activeUrls}</p>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg p-6">
              <h3 className="text-gray-400 text-sm">Expired URLs</h3>
              <p className="text-3xl font-bold text-red-600">{stats.expiredUrls}</p>
            </div>
          </div>
        )}

        {/* Create URL Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowModal(true)}
            className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition shadow-lg shadow-red-600/30"
          >
            + Create Short URL
          </button>
        </div>

        {/* URLs Table */}
        <div className="bg-gray-900 border border-gray-800 shadow-lg rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-800">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Original URL
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Short URL
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Clicks
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  QR Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-gray-900 divide-y divide-gray-800">
              {urls.map((url) => (
                <tr key={url.id} className="hover:bg-gray-800 transition">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-300 max-w-xs truncate">
                      {url.original_url}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-red-500 font-medium">{url.shortUrl}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-white font-semibold">{url.click_count}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {qrCodes[url.id] ? (
                      <div className="flex items-center space-x-2">
                        <img src={qrCodes[url.id]} alt="QR Code" className="w-10 h-10 rounded" />
                        <button
                          onClick={() => handleDownloadQR(url.id)}
                          className="text-xs text-red-500 hover:text-red-400"
                        >
                          Download
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-500">Loading...</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-400">
                      {new Date(url.created_at).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    <button
                      onClick={() => handleCopy(url.shortUrl)}
                      className="text-red-500 hover:text-red-400 font-medium"
                    >
                      Copy
                    </button>
                    <button
                      onClick={() => navigate(`/analytics/${url.id}`)}
                      className="text-green-500 hover:text-green-400 font-medium"
                    >
                      Analytics
                    </button>
                    <button
                      onClick={() => handleDelete(url.id)}
                      className="text-red-600 hover:text-red-500 font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {urls.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    No URLs created yet. Click "Create Short URL" to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create URL Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 max-w-md w-full mx-4 shadow-2xl">
            <h2 className="text-2xl font-bold mb-4 text-white">Create Short URL</h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Original URL *
                  </label>
                  <input
                    type="url"
                    required
                    className="w-full px-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                    placeholder="https://example.com"
                    value={formData.originalUrl}
                    onChange={(e) => setFormData({ ...formData, originalUrl: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Custom Alias (optional)
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                    placeholder="my-custom-link"
                    value={formData.customAlias}
                    onChange={(e) => setFormData({ ...formData, customAlias: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Expiry Date (optional)
                  </label>
                  <input
                    type="datetime-local"
                    className="w-full px-3 py-2 border border-gray-700 bg-gray-800 text-white rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-700 rounded-md text-gray-300 hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 shadow-lg shadow-red-600/30"
                >
                  {submitting ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
