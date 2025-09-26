'use client';

import { useState, useEffect } from 'react';

interface Vehicle {
  id: string;
  providerId: string;
  type: string;
  capacity: number;
  status: string;
  licensePlate?: string;
}

interface Provider {
  id: string;
  name: string;
  contact: string;
  commission: number;
}

interface User {
  id: string;
  email: string;
  role: 'ADMIN' | 'SUPER_ADMIN' | 'PROVIDER';
  providerId?: string;
}

interface VehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingVehicle: Vehicle | null;
  user: User | null;
  providers: Provider[];
  onSave: (formData: { providerId: string; type: string; capacity: number; licensePlate?: string }) => Promise<{ success: boolean; message: string }>;
  loading: boolean;
}

export default function VehicleModal({
  isOpen,
  onClose,
  editingVehicle,
  user,
  providers,
  onSave,
  loading,
}: VehicleModalProps) {
  const [form, setForm] = useState({
    providerId: '',
    type: 'LUXURY',
    capacity: 1,
    licensePlate: '',
  });

  useEffect(() => {
    if (editingVehicle) {
      setForm({
        providerId: editingVehicle.providerId,
        type: editingVehicle.type,
        capacity: editingVehicle.capacity,
        licensePlate: editingVehicle.licensePlate || '',
      });
    } else {
      setForm({
        providerId: user?.role === 'PROVIDER' && user.providerId ? user.providerId : '',
        type: 'LUXURY',
        capacity: 1,
        licensePlate: '',
      });
    }
  }, [editingVehicle, isOpen, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await onSave(form);
    if (result.success) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center">
              <div className="bg-white/20 rounded-full p-3 mr-4">
                <span className="text-2xl">🚗</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">{editingVehicle ? 'Editar Vehículo' : 'Nuevo Vehículo'}</h2>
                <p className="text-green-100 mt-1">Gestiona la información del vehículo</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-green-100 border border-green-300 rounded-lg hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 bg-white text-green-600 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-medium transition-all shadow-lg hover:shadow-xl"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600 mr-2"></div>
                )}
                <span>💾</span>
                <span className="ml-2">{loading ? (editingVehicle ? 'Actualizando...' : 'Creando...') : (editingVehicle ? 'Actualizar' : 'Crear')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-8">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-6 rounded-xl border border-green-200 dark:border-green-800">
              <div className="flex items-center mb-6">
                <div className="bg-green-100 dark:bg-green-800 rounded-full p-3 mr-4">
                  <span className="text-green-600 dark:text-green-400 text-2xl">🚙</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Información del Vehículo</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Completa los datos del vehículo</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN' ? (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Proveedor</label>
                    <select
                      value={form.providerId}
                      onChange={(e) => setForm({...form, providerId: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                      required
                    >
                      <option value="">Seleccionar Proveedor</option>
                      {providers.map(provider => (
                        <option key={provider.id} value={provider.id}>
                          {provider.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Proveedor</label>
                    <div className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-600 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300">
                      {providers.find(p => p.id === user?.providerId)?.name || 'No encontrado'}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tipo de Vehículo</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({...form, type: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    required
                  >
                    <option value="LUXURY">🚗 Lujo</option>
                    <option value="SUBURBAN">🚐 Suburban</option>
                    <option value="TRANSPORTER">🚛 Transporter</option>
                    <option value="CRAFTER">🚚 Crafter</option>
                    <option value="AUTOBUS">🚌 Autobús</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Capacidad de Pasajeros</label>
                  <input
                    type="number"
                    value={form.capacity}
                    onChange={(e) => setForm({...form, capacity: Number(e.target.value)})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: 4"
                    min="1"
                    max="50"
                    required
                  />
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Número máximo de pasajeros
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Placa del Vehículo (Opcional)</label>
                  <input
                    type="text"
                    value={form.licensePlate}
                    onChange={(e) => setForm({...form, licensePlate: e.target.value.toUpperCase()})} // Convert to uppercase
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: ABC-123"
                    maxLength={10}
                  />
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Placa oficial del vehículo (se convertirá a mayúsculas)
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