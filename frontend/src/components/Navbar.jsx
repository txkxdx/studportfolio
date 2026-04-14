import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, LayoutDashboard } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white/70 backdrop-blur-xl border-b border-gray-200/50 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="flex items-center space-x-3 text-xl font-bold text-gray-800">
          <img 
            src="/logo.png" 
            alt="Логотип колледжа" 
            className="h-10 w-auto object-contain"
          />
          <span>StudentPortfolio</span>
        </Link>
        
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <Link 
                to="/dashboard" 
                className="flex items-center space-x-1 text-gray-600 hover:text-red-600 transition-colors px-3 py-2 rounded-lg hover:bg-gray-100/50"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>Личный кабинет</span>
              </Link>
              <div className="flex items-center space-x-2 text-gray-600">
                <User className="h-4 w-4" />
                <span>{user.full_name}</span>
              </div>
              <button 
                onClick={handleLogout} 
                className="flex items-center space-x-1 text-gray-600 hover:text-red-600 transition-colors px-3 py-2 rounded-lg hover:bg-gray-100/50"
              >
                <LogOut className="h-4 w-4" />
                <span>Выйти</span>
              </button>
            </>
          ) : (
            <>
              <Link 
                to="/login" 
                className="text-gray-600 hover:text-red-600 transition-colors px-4 py-2 rounded-lg hover:bg-gray-100/50"
              >
                Вход
              </Link>
              <Link 
                to="/register" 
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors shadow-sm"
              >
                Регистрация
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}