'use client';

import { useState, useEffect } from 'react';

interface ReportsTabProps {
  user: any;
}

interface Stats {
  bookings: {
    total: number;
    pending: number;
    completed: number;
  };
  providers: {
    total: number;
    active: number;
  };
  vehicles: {
    total: number;
    available: number;
  };
  drivers: {
    total: number;
  };
  revenue: {
    total: number;
  };
}

export default function ReportsTab({ user }: ReportsTabProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        let url = `${process.env.NEXT_PUBLIC_API_URL}/reports/general`;

        // If user is a provider, get provider-specific stats
        if (user?.role === 'PROVIDER' && user?.providerId) {
          url = `${process.env.NEXT_PUBLIC_API_URL}/reports/provider?providerId=${user.providerId}`;
        }

        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        const data = await response.json();
        if (data.success) {
          setStats(data.data);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Cargando estadísticas...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="text-center">
          <div className="text-gray-400 text-lg mb-2">📊</div>
          <p className="text-gray-500">No se pudieron cargar las estadísticas</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-600">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            📊 Reportes y Estadísticas
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {user?.role === 'PROVIDER' ? 'Estadísticas de tu proveedor' : 'Estadísticas generales del sistema'}
          </p>
        </div>

        <div className="p-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Bookings */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 p-6 rounded-lg border border-blue-200 dark:border-blue-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Reservas</p>
                  <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">{stats.bookings.total}</p>
                </div>
                <div className="text-blue-500 text-2xl">📋</div>
              </div>
              <div className="mt-4 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-blue-600 dark:text-blue-400">Pendientes:</span>
                  <span className="font-medium">{stats.bookings.pending}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-green-600 dark:text-green-400">Completadas:</span>
                  <span className="font-medium">{stats.bookings.completed}</span>
                </div>
              </div>
            </div>

            {/* Revenue */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 p-6 rounded-lg border border-green-200 dark:border-green-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600 dark:text-green-400">Ingresos Totales</p>
                  <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                    ${stats.revenue.total.toLocaleString('es-MX')}
                  </p>
                </div>
                <div className="text-green-500 text-2xl">💰</div>
              </div>
            </div>

            {/* Vehicles */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 p-6 rounded-lg border border-purple-200 dark:border-purple-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Vehículos</p>
                  <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">{stats.vehicles.total}</p>
                </div>
                <div className="text-purple-500 text-2xl">🚗</div>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs">
                  <span className="text-purple-600 dark:text-purple-400">Disponibles:</span>
                  <span className="font-medium">{stats.vehicles.available}</span>
                </div>
              </div>
            </div>

            {/* Drivers */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 p-6 rounded-lg border border-orange-200 dark:border-orange-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Choferes</p>
                  <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">{stats.drivers.total}</p>
                </div>
                <div className="text-orange-500 text-2xl">👨‍✈️</div>
              </div>
            </div>
          </div>

          {/* Providers Stats - Only for admins */}
          {user?.role !== 'PROVIDER' && (
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 p-6 rounded-lg border border-indigo-200 dark:border-indigo-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">Proveedores</p>
                  <p className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">{stats.providers.total}</p>
                </div>
                <div className="text-indigo-500 text-2xl">🏢</div>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs">
                  <span className="text-indigo-600 dark:text-indigo-400">Activos:</span>
                  <span className="font-medium">{stats.providers.active}</span>
                </div>
              </div>
            </div>
          )}

          {/* Additional Info */}
          <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Información del Reporte</h3>
            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <p>• Los datos se actualizan en tiempo real</p>
              <p>• Las estadísticas incluyen todas las reservas completadas</p>
              {user?.role === 'PROVIDER' && (
                <p>• Este reporte muestra solo las estadísticas de tu proveedor</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}