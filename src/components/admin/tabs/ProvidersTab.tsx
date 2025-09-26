'use client';

import { useState } from 'react';

interface Provider {
  id: string;
  name: string;
  contact: string;
  commission: number;
  phone?: string;
  email?: string;
  isActive?: boolean;
  apiKey?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassword?: string;
  smtpSecure?: boolean;
  canManageBookings?: boolean;
  canManageVehicles?: boolean;
  canManageDrivers?: boolean;
  canViewReports?: boolean;
  canSendEmails?: boolean;
}

interface Vehicle {
  id: string;
  providerId: string;
  type: string;
  capacity: number;
  status: string;
}

interface ProvidersTabProps {
  providers: Provider[];
  vehicles: Vehicle[];
  showProviderModal: () => void;
  handleEditProviderClick: (provider: Provider) => void;
  handleConfigureProvider: (provider: Provider) => void;
  handleDeleteProvider: (id: string) => void;
  handleViewProviderDetails: (provider: Provider) => void;
  showMessage: (title: string, content: string, type?: 'success' | 'error' | 'warning') => void;
  showConfirmation: (message: string, action: () => void) => void;
}

export default function ProvidersTab({
  providers,
  vehicles,
  showProviderModal,
  handleEditProviderClick,
  handleConfigureProvider,
  handleDeleteProvider,
  handleViewProviderDetails,
  showMessage,
  showConfirmation,
}: ProvidersTabProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProviders = providers.filter(provider => {
    return searchTerm === '' ||
      provider.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      provider.contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
      provider.email?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleDelete = (id: string) => {
    const provider = providers.find(p => p.id === id);
    if (!provider) return;

    const associatedVehicles = vehicles.filter(v => v.providerId === id);

    if (associatedVehicles.length > 0) {
      showMessage(
        'No se puede eliminar',
        `Este proveedor tiene ${associatedVehicles.length} vehículo(s) asociado(s).\nDebes eliminar los vehículos primero.`,
        'warning'
      );
      return;
    }

    showConfirmation('¿Estás seguro de eliminar este proveedor?', () => handleDeleteProvider(id));
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-600">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Gestión de Proveedores</h2>
          <button
            onClick={showProviderModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            + Nuevo Proveedor
          </button>
        </div>

        {/* Search */}
        <div className="flex gap-4 items-center">
          <div className="flex-1 min-w-64">
            <input
              type="text"
              placeholder="Buscar por nombre, contacto o email..."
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
                Contacto
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Comisión (%)
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
            {filteredProviders.map((provider) => (
              <tr key={provider.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-8 py-6 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  {provider.name}
                </td>
                <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {provider.contact}
                </td>
                <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-medium">
                  {provider.commission}%
                </td>
                <td className="px-8 py-6 whitespace-nowrap">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewProviderDetails(provider)}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                    >
                      👁️ Ver
                    </button>
                    <button
                      onClick={() => handleEditProviderClick(provider)}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={() => handleConfigureProvider(provider)}
                      className="inline-flex items-center px-3 py-2 text-sm font-medium text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
                    >
                      ⚙️ Configurar
                    </button>
                    <button
                      onClick={() => handleDelete(provider.id)}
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

        {filteredProviders.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-2">🏢</div>
            <p className="text-gray-500">No se encontraron proveedores con los filtros aplicados</p>
          </div>
        )}
      </div>
    </div>
  );
}