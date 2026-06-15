import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { analyticsAPI, urlAPI } from '../services/api';

function Analytics() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [analyticsRes, qrRes] = await Promise.all([
        analyticsAPI.get(id),
        urlAPI.getQRCode(id)
      ]);
      setData(analyticsRes.data);
      setQrCode(qrRes.data.qrCode);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = () => {
    const link = document.createElement('a');
    link.href = qrCode;
    link.download = 'qrcode.png';
    link.click();
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen bg-black text-white">Loading...</div>;
  }

  if (!data) {
    return <div className="flex justify-center items-center h-screen bg-black text-white">No data found</div>;
  }

  const { url, analytics } = data;

  const COLORS = ['#ef4444', '#dc2626', '#b91c1c', '#991b1b', '#7f1d1d'];

  return (
    <div className="min-h-screen bg-black">
      {/* Navbar */}
      <nav className="bg-gray-900 border-b border-gray-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-red-500 hover:text-red-400 font-medium"
              >
                ← Back
              </button>
              <h1 className="text-xl font-bold text-white">Analytics</h1>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* URL Info Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 text-white">URL Details</h2>
          <div className="space-y-2">
            <div>
              <span className="text-gray-400">Original URL:</span>
              <p className="text-gray-200 break-all">{url.originalUrl}</p>
            </div>
            <div>
              <span className="text-gray-400">Short Code:</span>
              <p className="text-red-500 font-medium">{url.shortCode}</p>
            </div>
            <div>
              <span className="text-gray-400">Created:</span>
              <p className="text-gray-200">{new Date(url.createdAt).toLocaleString()}</p>
            </div>
            {url.expiryDate && (
              <div>
                <span className="text-gray-400">Expires:</span>
                <p className="text-gray-200">{new Date(url.expiryDate).toLocaleString()}</p>
              </div>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-gray-400 text-sm">Total Clicks</h3>
            <p className="text-3xl font-bold text-red-500">{analytics.totalClicks}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-gray-400 text-sm">Last Visited</h3>
            <p className="text-lg font-semibold text-gray-200">
              {analytics.lastVisited
                ? new Date(analytics.lastVisited).toLocaleString()
                : 'Never'}
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg p-6">
            <h3 className="text-gray-400 text-sm">QR Code</h3>
            {qrCode && (
              <div className="mt-2">
                <img src={qrCode} alt="QR Code" className="w-32 h-32 rounded" />
                <button
                  onClick={downloadQR}
                  className="mt-2 text-sm text-red-500 hover:text-red-400 font-medium"
                >
                  Download QR
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Daily Clicks Chart */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 text-white">Daily Click Trends (Last 30 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.dailyClicks}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '0.5rem' }}
                itemStyle={{ color: '#fff' }}
              />
              <Line type="monotone" dataKey="clicks" stroke="#ef4444" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Browser and Device Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-lg font-semibold mb-4 text-white">Browser Statistics</h2>
            {analytics.browserStats.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={analytics.browserStats}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.browser}: ${entry.count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {analytics.browserStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '0.5rem' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500">No data available</p>
            )}
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg p-6">
            <h2 className="text-lg font-semibold mb-4 text-white">Device Statistics</h2>
            {analytics.deviceStats.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={analytics.deviceStats}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.device}: ${entry.count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {analytics.deviceStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '0.5rem' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-500">No data available</p>
            )}
          </div>
        </div>

        {/* Recent Visits */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-lg p-6">
          <h2 className="text-lg font-semibold mb-4 text-white">Recent Visits</h2>
          {analytics.recentVisits.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-800">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Browser
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Device
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      IP Address
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-gray-900 divide-y divide-gray-800">
                  {analytics.recentVisits.map((visit) => (
                    <tr key={visit.id} className="hover:bg-gray-800 transition">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                        {new Date(visit.visited_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                        {visit.browser}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                        {visit.device}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                        {visit.ip_address}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No visits yet</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Analytics;
