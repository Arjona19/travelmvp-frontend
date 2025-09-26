'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTheme } from '../../contexts/ThemeContext';

interface User {
  id: string;
  email: string;
  role: 'ADMIN' | 'SUPER_ADMIN' | 'PROVIDER';
  providerId?: string;
}

interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  status: string;
  totalClient: number;
  createdAt: string;
}

interface Notification {
  id: string;
  customerName: string;
  customerEmail: string;
  totalClient: number;
  createdAt: string;
  message: string;
}

interface Provider {
  id: string;
  name: string;
  contact: string;
  commission: number;
  phone?: string;
  email?: string;
  isActive?: boolean;
  canManageBookings?: boolean;
  canManageVehicles?: boolean;
  canManageDrivers?: boolean;
  canViewReports?: boolean;
  canSendEmails?: boolean;
}

interface AdminLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: User | null;
  provider?: Provider | null;
  unconfirmedBookings: Booking[];
  showNotifications: boolean;
  setShowNotifications: (show: boolean) => void;
  notifications?: Notification[];
}

export default function AdminLayout({
  children,
  activeTab,
  setActiveTab,
  user,
  provider,
  unconfirmedBookings,
  showNotifications,
  setShowNotifications,
  notifications = [],
}: AdminLayoutProps) {
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (showNotifications && !target.closest('.notifications-container')) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications, setShowNotifications]);

  const userRole = user?.role as 'ADMIN' | 'PROVIDER' | 'SUPER_ADMIN';

  // Define base tabs with role restrictions
  const baseTabs = [
    { id: 'bookings', label: '📋 Reservas', desc: 'Gestionar reservas', roles: ['ADMIN', 'SUPER_ADMIN', 'PROVIDER'], permission: 'canManageBookings' },
    { id: 'providers', label: '🏢 Proveedores', desc: 'Administrar proveedores', roles: ['ADMIN', 'SUPER_ADMIN'] },
    { id: 'fleets', label: '🚛 Flotas', desc: 'Gestionar flotas', roles: ['ADMIN', 'SUPER_ADMIN', 'PROVIDER'], permission: 'canManageVehicles' },
    { id: 'vehicles', label: '🚗 Vehículos', desc: 'Control de flota', roles: ['ADMIN', 'SUPER_ADMIN', 'PROVIDER'], permission: 'canManageVehicles' },
    { id: 'drivers', label: '👨‍✈️ Choferes', desc: 'Gestionar choferes', roles: ['ADMIN', 'SUPER_ADMIN', 'PROVIDER'], permission: 'canManageDrivers' },
    { id: 'reports', label: '📊 Reportes', desc: 'Ver estadísticas y reportes', roles: ['ADMIN', 'SUPER_ADMIN', 'PROVIDER'], permission: 'canViewReports' },
    { id: 'airports', label: '✈️ Aeropuertos', desc: 'Gestionar aeropuertos', roles: ['ADMIN', 'SUPER_ADMIN'] },
    { id: 'hotels', label: '🏨 Hoteles', desc: 'Gestionar hoteles', roles: ['ADMIN', 'SUPER_ADMIN'] },
    { id: 'zones', label: '📍 Zonas', desc: 'Gestionar zonas', roles: ['ADMIN', 'SUPER_ADMIN'] },
    { id: 'platform-config', label: '⚙️ Configuración de la Plataforma', desc: 'Configuración del sistema', roles: ['SUPER_ADMIN'] },
  ];

  // Filter tabs based on user role and provider permissions
  const tabs = baseTabs.filter(tab => {
    if (!user) return false;

    // Check role-based access
    if (!tab.roles.includes(user.role)) return false;

    // For providers, check specific permissions
    if (user.role === 'PROVIDER' && tab.permission && provider) {
      return provider[tab.permission as keyof Provider] === true;
    }

    // For drivers and reports tabs, check specific permissions
    if (user.role === 'PROVIDER' && tab.id === 'drivers' && provider) {
      return provider.canManageDrivers === true;
    }

    if (user.role === 'PROVIDER' && tab.id === 'reports' && provider) {
      return provider.canViewReports === true;
    }

    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex items-center justify-center h-16 px-4 bg-blue-600 dark:bg-blue-700">
          <h1 className="text-xl font-bold text-white">GoTravel Admin</h1>
        </div>
        <nav className="mt-8 px-4">
          <ul className="space-y-2">
            {tabs.map((tab) => (
              <li key={tab.id}>
                <button
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-lg font-medium text-sm transition-all ${
                    activeTab === tab.id
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-blue-700 dark:hover:text-blue-300'
                  }`}
                >
                  <div className="font-semibold">{tab.label}</div>
                  <div className="text-xs opacity-75 mt-1">{tab.desc}</div>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between px-4 py-4">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden mr-4 p-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-colors"
              >
                <span className="text-xl">☰</span>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Panel de Administración</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Gestiona reservas, proveedores y vehículos</p>
                {user && (
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    Usuario: {user.email} | Rol: {user.role === 'ADMIN' ? 'Administrador' : user.role === 'SUPER_ADMIN' ? 'Super Administrador' : 'Proveedor'}
                  </p>
                )}
              </div>
            </div>
            <nav className="flex items-center space-x-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-colors rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                title={`Cambiar a modo ${theme === 'light' ? 'oscuro' : 'claro'}`}
              >
                <span className="text-xl">
                  {theme === 'light' ? '🌙' : '☀️'}
                </span>
              </button>

              {/* Notifications Bell */}
              <div className="relative notifications-container">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-colors"
                >
                  <span className="text-xl">🔔</span>
                  {(unconfirmedBookings.length > 0 || notifications.length > 0) && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold animate-pulse">
                      {(unconfirmedBookings.length + notifications.length) > 9 ? '9+' : (unconfirmedBookings.length + notifications.length)}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-50">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-600">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Notificaciones</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Reservas nuevas y pendientes</p>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length > 0 || unconfirmedBookings.length > 0 ? (
                        <>
                          {/* Real-time notifications */}
                          {notifications.map((notification) => (
                            <div
                              key={`rt-${notification.id}`}
                              className="p-4 border-b border-gray-100 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer bg-blue-50 dark:bg-blue-900/20"
                              onClick={() => {
                                setActiveTab('bookings');
                                setShowNotifications(false);
                              }}
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="flex items-center mb-1">
                                    <span className="inline-block w-2 h-2 bg-blue-500 rounded-full mr-2 animate-pulse"></span>
                                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Nueva Reserva</p>
                                  </div>
                                  <p className="font-medium text-gray-900 dark:text-white">{notification.customerName}</p>
                                  <p className="text-sm text-gray-600 dark:text-gray-400">{notification.customerEmail}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                    {new Date(notification.createdAt).toLocaleDateString('es-MX', {
                                      day: 'numeric',
                                      month: 'short',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                                    Nueva
                                  </span>
                                  <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">${notification.totalClient}</p>
                                </div>
                              </div>
                            </div>
                          ))}

                          {/* Unconfirmed bookings */}
                          {unconfirmedBookings.slice(0, 10 - notifications.length).map((booking) => (
                            <div
                              key={booking.id}
                              className="p-4 border-b border-gray-100 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                              onClick={() => {
                                setActiveTab('bookings');
                                setShowNotifications(false);
                              }}
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <p className="font-medium text-gray-900 dark:text-white">{booking.customerName}</p>
                                  <p className="text-sm text-gray-600 dark:text-gray-400">{booking.customerEmail}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                    {new Date(booking.createdAt).toLocaleDateString('es-MX', {
                                      day: 'numeric',
                                      month: 'short',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200">
                                    Pendiente
                                  </span>
                                  <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">${booking.totalClient}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </>
                      ) : (
                        <div className="p-8 text-center">
                          <div className="text-green-500 text-2xl mb-2">✅</div>
                          <p className="text-gray-500">No hay notificaciones</p>
                        </div>
                      )}
                    </div>
                    {(unconfirmedBookings.length > 10 - notifications.length) && (
                      <div className="p-3 text-center border-t border-gray-200">
                        <button
                          onClick={() => {
                            setActiveTab('bookings');
                            setShowNotifications(false);
                          }}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Ver todas las reservas →
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <Link
                href="/"
                className="p-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                title="Volver al sitio"
              >
                <span className="text-xl">🏠</span>
              </Link>
              <button
                onClick={() => setShowLogoutModal(true)}
                className="p-2 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                title="Cerrar sesión"
              >
                <span className="text-xl">🚪</span>
              </button>
            </nav>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 p-6 bg-white dark:bg-gray-800">
          {children}
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-sm mx-4">
            <div className="text-center">
              <div className="text-4xl mb-4">🚪</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Cerrar Sesión
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                ¿Estás seguro de que quieres cerrar sesión?
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}