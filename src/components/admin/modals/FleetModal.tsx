'use client';

import { useState, useEffect } from 'react';

interface Fleet {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  providerId: string;
}

interface Provider {
  id: string;
  name: string;
  contact: string;
  commission: number;
}

interface FleetModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingFleet: Fleet | null;
  user: any;
  providers: Provider[];
  onSave: (formData: { providerId: string; name: string; description?: string }) => Promise<{ success: boolean; message: string }>;
  loading: boolean;
}

export default function FleetModal({
  isOpen,
  onClose,
  editingFleet,
  user,
  providers,
  onSave,
  loading,
}: FleetModalProps) {
  const [form, setForm] = useState({
    providerId: '',
    name: '',
    description: '',
  });

  useEffect(() => {
    if (editingFleet && isOpen) {
      setForm({
        providerId: editingFleet.providerId,
        name: editingFleet.name,
        description: editingFleet.description || '',
      });
    } else if (isOpen) {
      // For new fleet, pre-select provider if user is a provider
      setForm({
        providerId: user?.role === 'PROVIDER' ? user.providerId : '',
        name: '',
        description: '',
      });
    }
  }, [editingFleet, isOpen, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await onSave(form);
    if (result.success) {
      onClose();
    }
  };

  // Filter providers based on user role
  const availableProviders = user?.role === 'PROVIDER'
    ? providers.filter(p => p.id === user.providerId)
    : providers;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center">
              <div className="bg-white/20 rounded-full p-3 mr-4">
                <span className="text-2xl">🚛</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">{editingFleet ? 'Editar Flota' : 'Nueva Flota'}</h2>
                <p className="text-teal-100 mt-1">Gestiona la información de la flota</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-teal-100 border border-teal-300 rounded-lg hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 bg-white text-teal-600 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-medium transition-all shadow-lg hover:shadow-xl"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-600 mr-2"></div>
                )}
                <span>💾</span>
                <span className="ml-2">{loading ? (editingFleet ? 'Actualizando...' : 'Creando...') : (editingFleet ? 'Actualizar' : 'Crear')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-8">
            <div className="bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 p-6 rounded-xl border border-teal-200 dark:border-teal-800">
              <div className="flex items-center mb-6">
                <div className="bg-teal-100 dark:bg-teal-800 rounded-full p-3 mr-4">
                  <span className="text-teal-600 dark:text-teal-400 text-2xl">🚚</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Información de la Flota</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Completa los datos de la flota de vehículos</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-6">
                {user?.role !== 'PROVIDER' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Proveedor</label>
                    <select
                      value={form.providerId}
                      onChange={(e) => setForm({...form, providerId: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                      required
                    >
                      <option value="">Seleccionar Proveedor</option>
                      {availableProviders.map((provider) => (
                        <option key={provider.id} value={provider.id}>
                          {provider.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nombre de la Flota</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: Flota Centro"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Descripción (Opcional)</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({...form, description: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Describe la flota, zona de cobertura, etc."
                    rows={4}
                  />
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Información adicional sobre la flota (zona de operación, tipo de servicio, etc.)
                  </p>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}