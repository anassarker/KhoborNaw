import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Newspaper } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Seo } from '../../components/shared/Seo';

export const NotFoundPage: React.FC = () => (
  <div className="min-h-screen bg-gray-950">
    <Seo title="Page Not Found (404)" description="The page you are looking for could not be found on খবরনাও." path="/404" noindex />
    <Navbar />
    <div className="pt-32 pb-20 max-w-3xl mx-auto px-4 text-center">
      <p className="text-7xl font-black text-red-600 mb-4">404</p>
      <h1 className="text-3xl font-bold text-white mb-3">Page Not Found</h1>
      <p className="text-gray-400 mb-8">The page you are looking for doesn't exist or has been moved.</p>
      <div className="flex items-center justify-center gap-3 flex-wrap">
        <Link to="/" className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors">
          <Home size={16} /> Go Home
        </Link>
        <Link to="/news" className="flex items-center gap-2 px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-lg text-sm font-medium transition-colors">
          <Newspaper size={16} /> Latest News
        </Link>
      </div>
    </div>
    <Footer />
  </div>
);

export default NotFoundPage;
