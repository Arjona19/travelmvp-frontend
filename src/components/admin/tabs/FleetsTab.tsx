'use client';

import { useState } from 'react';

interface Fleet {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  providerId: string;
  vehicles: Vehicle[];
  drivers: FleetDriver[];
  _count: {
    vehicles: number;
    drivers: number;
  };
}

interface Vehicle {
  id: string;
  type: string;
  capacity: number;
  licensePlate?: string;
  status: string;
}

interface FleetDriver {
  id: string;
  driver: {
    id: string;
    name: string;
    phone: string;
    email?: string;
  };
}

interface Provider {
  id: string;
  name: string;
}

interface FleetsTabProps {
  fleets: Fleet[];
  providers: Provider[];
  user: any;
  showFleetModal: () => void;
  handleEditFleetClick: (fleet: Fleet) => void;
  handleDeleteFleet: (id: string) => void;
  handleViewFleetDetails: (fleet: Fleet) => void;
  showMessage: (title: string, content: string, type?: 'success' | 'error' | 'warning') => void;
  showConfirmation: (message: string, action: () => void) => void;
}

export default function FleetsTab({
  fleets,
  providers,
  user,
  showFleetModal,
  handleEditFleetClick,
  handleDeleteFleet,
  handleViewFleetDetails,
  showMessage,
  showConfirmation,
}: FleetsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredFleets = fleets.filter(fleet => {
    const provider = providers.find(p => p.id === fleet.providerId);
    return searchTerm === '' ||
      fleet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      provider?.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleDelete = (id: string) => {
    const fleet = fleets.find(f => f.id === id);
    if (!fleet) return;

    showConfirmation('¿Estás seguro de eliminar esta flota?', () => handleDeleteFleet(id));
  };

  const getProviderName = (providerId: string) => {
    const provider = providers.find(p => p.id === providerId);
    return provider?.name || 'Proveedor desconocido';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-600">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Gestión de Flotas</h2>
          <button
            onClick={showFleetModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            + Nueva Flota
          </button>
        </div>

        {/* Search */}
        <div className="flex gap-4 items-center">
          <div className="flex-1 min-w-64">
            <input
              type="text"
              placeholder="Buscar por nombre de flota o proveedor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-600">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Nombre
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Proveedor
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Vehículos
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Choferes
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
            {filteredFleets.map((fleet) => (
              <tr key={fleet.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-8 py-6 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  {fleet.name}
                </td>
                <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {getProviderName(fleet.providerId)}
                </td>
                <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {fleet._count.vehicles}
                </td>
                <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {fleet._count.drivers}
                </td>
                <td className="px-8 py-6 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    fleet.isActive
                      ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                      : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                  }`}>
                    {fleet.isActive ? 'Activa' : 'Inactiva'}
                  </span>
                </td>
                <td className="px-8 py-6 whitespace-nowrap">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewFleetDetails(fleet)}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                    >
                      👁️ Ver
                    </button>
                    <button
                      onClick={() => handleEditFleetClick(fleet)}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={() => handleDelete(fleet.id)}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      🗑️ Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredFleets.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-2">🚛</div>
            <p className="text-gray-500">No se encontraron flotas con los filtros aplicados</p>
          </div>
        )}
      </div>
    </div>
  );
}