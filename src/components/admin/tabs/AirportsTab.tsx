'use client';

import { useState } from 'react';

interface Airport {
  id: string;
  name: string;
  code: string;
  city: string;
  country: string;
}

interface AirportsTabProps {
  airports: Airport[];
  showAirportModal: () => void;
  handleEditAirportClick: (airport: Airport) => void;
  handleDeleteAirport: (id: string) => void;
  showMessage: (title: string, content: string, type?: 'success' | 'error' | 'warning') => void;
  showConfirmation: (message: string, action: () => void) => void;
}

export default function AirportsTab({
  airports,
  showAirportModal,
  handleEditAirportClick,
  handleDeleteAirport,
  showMessage,
  showConfirmation,
}: AirportsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAirports = airports.filter(airport =>
    searchTerm === '' ||
    airport.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    airport.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    airport.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: string) => {
    showConfirmation('¿Estás seguro de eliminar este aeropuerto?', () => handleDeleteAirport(id));
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-600">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Gestión de Aeropuertos</h2>
          <button
            onClick={showAirportModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            + Nuevo Aeropuerto
          </button>
        </div>

        {/* Search */}
        <div className="flex gap-4 items-center">
          <div className="flex-1 min-w-64">
            <input
              type="text"
              placeholder="Buscar por nombre, código o ciudad..."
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
                Código
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Ciudad
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                País
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
            {filteredAirports.map((airport) => (
              <tr key={airport.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-8 py-6 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  {airport.name}
                </td>
                <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {airport.code}
                </td>
                <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {airport.city}
                </td>
                <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {airport.country}
                </td>
                <td className="px-8 py-6 whitespace-nowrap">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditAirportClick(airport)}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={() => handleDelete(airport.id)}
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

        {filteredAirports.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-2">✈️</div>
            <p className="text-gray-500">No se encontraron aeropuertos</p>
          </div>
        )}
      </div>
    </div>
  );
}