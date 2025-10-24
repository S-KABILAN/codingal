import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="container-main">
        <div className="flex justify-between items-center py-4">
          {/* Logo and Brand */}
          <Link
            to="/"
            className="flex items-center space-x-3 hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8 bg-gray-800 rounded-md flex items-center justify-center">
              <span className="text-white text-sm font-bold">AC</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
              Codignal
              </h1>
              <p className="text-xs text-gray-500">Learning Platform</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-6">
            <Link
              to="/"
              className="flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors font-medium text-gray-700"
            >
              <span className="text-sm">Dashboard</span>
            </Link>
            <Link
              to="/code-analyzer"
              className="flex items-center space-x-2 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors font-medium text-gray-700"
            >
              <span className="text-sm">Code Analyzer</span>
            </Link>

            {/* User Profile */}
            <div className="flex items-center space-x-3 pl-6 border-l border-gray-200">
              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-gray-600">S</span>
              </div>
              <div className="text-sm">
                <p className="font-medium text-gray-900">Student</p>
                <p className="text-gray-500">ID: 1</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
