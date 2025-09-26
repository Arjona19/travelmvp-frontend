'use client';

import { useState, useEffect } from 'react';

interface Driver {
  id: string;
  name: string;
  phone: string;
  email?: string;
  license?: string;
  providerId: string;
}

interface Provider {
  id: string;
  name: string;
  contact: string;
  commission: number;
}

interface DriverModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingDriver: Driver | null;
  user: any;
  providers: Provider[];
  onSave: (formData: { providerId: string; name: string; phone: string; email?: string; license?: string }) => Promise<{ success: boolean; message: string }>;
  loading: boolean;
}

export default function DriverModal({
  isOpen,
  onClose,
  editingDriver,
  user,
  providers,
  onSave,
  loading,
}: DriverModalProps) {
  const [form, setForm] = useState({
    providerId: '',
    name: '',
    phone: '',
    email: '',
    license: '',
  });

  useEffect(() => {
    if (editingDriver && isOpen) {
      setForm({
        providerId: editingDriver.providerId,
        name: editingDriver.name,
        phone: editingDriver.phone,
        email: editingDriver.email || '',
        license: editingDriver.license || '',
      });
    } else if (isOpen) {
      // For new driver, pre-select provider if user is a provider
      setForm({
        providerId: user?.role === 'PROVIDER' ? user.providerId : '',
        name: '',
        phone: '',
        email: '',
        license: '',
      });
    }
  }, [editingDriver, isOpen, user]);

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
        <div className="sticky top-0 z-10 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center">
              <div className="bg-white/20 rounded-full p-3 mr-4">
                <span className="text-2xl">👨‍✈️</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">{editingDriver ? 'Editar Chofer' : 'Nuevo Chofer'}</h2>
                <p className="text-orange-100 mt-1">Gestiona la información del chofer</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-orange-100 border border-orange-300 rounded-lg hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 bg-white text-orange-600 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-medium transition-all shadow-lg hover:shadow-xl"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-600 mr-2"></div>
                )}
                <span>💾</span>
                <span className="ml-2">{loading ? (editingDriver ? 'Actualizando...' : 'Creando...') : (editingDriver ? 'Actualizar' : 'Crear')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-8">
            <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-6 rounded-xl border border-orange-200 dark:border-orange-800">
              <div className="flex items-center mb-6">
                <div className="bg-orange-100 dark:bg-orange-800 rounded-full p-3 mr-4">
                  <span className="text-orange-600 dark:text-orange-400 text-2xl">🚗</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Información del Chofer</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Completa los datos del conductor</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {user?.role !== 'PROVIDER' && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Proveedor</label>
                    <select
                      value={form.providerId}
                      onChange={(e) => setForm({...form, providerId: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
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

                <div className={user?.role === 'PROVIDER' ? 'md:col-span-2' : ''}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nombre Completo</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: Juan Pérez García"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Teléfono</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({...form, phone: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: +52 55 1234 5678"
                    required
                  />
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Número de contacto principal
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email (Opcional)</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: juan.perez@email.com"
                  />
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Para notificaciones y comunicaciones
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Licencia de Conducir (Opcional)</label>
                  <input
                    type="text"
                    value={form.license}
                    onChange={(e) => setForm({...form, license: e.target.value.toUpperCase()})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: A123456789"
                    maxLength={15}
                  />
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Número oficial de la licencia (se convertirá a mayúsculas)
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