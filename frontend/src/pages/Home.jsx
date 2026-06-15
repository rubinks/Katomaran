import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-black to-red-950 flex items-center justify-center">
      <div className="text-center text-white px-4">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-red-600 rounded-full mb-6 shadow-lg shadow-red-600/50">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </div>
        </div>
        <h1 className="text-6xl font-bold mb-4 text-red-500">LinkForge</h1>
        <p className="text-2xl mb-2 text-gray-300">Professional URL Shortener</p>
        <p className="text-lg mb-8 text-gray-400 opacity-90">
          Shorten URLs, track analytics, and manage your links with ease
        </p>
        <div className="space-x-4">
          <Link
            to="/login"
            className="bg-red-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-red-700 transition shadow-lg shadow-red-600/30"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="bg-transparent border-2 border-red-600 text-red-500 px-8 py-3 rounded-lg font-semibold hover:bg-red-600 hover:text-white transition"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
