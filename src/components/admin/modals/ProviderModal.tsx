'use client';

import { useState, useEffect } from 'react';

interface Provider {
  id: string;
  name: string;
  contact: string;
  commission: number;
  phone?: string;
  email?: string;
}

interface ProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingProvider: Provider | null;
  onSave: (formData: { name: string; contact: string; phone?: string; email?: string; commission: number }) => Promise<{ success: boolean; message: string }>;
  loading: boolean;
}

export default function ProviderModal({
  isOpen,
  onClose,
  editingProvider,
  onSave,
  loading,
}: ProviderModalProps) {
  const [form, setForm] = useState({
    name: '',
    contact: '',
    phone: '',
    email: '',
    commission: 0,
  });

  useEffect(() => {
    if (editingProvider) {
      setForm({
        name: editingProvider.name,
        contact: editingProvider.contact,
        phone: editingProvider.phone || '',
        email: editingProvider.email || '',
        commission: editingProvider.commission,
      });
    } else {
      setForm({
        name: '',
        contact: '',
        phone: '',
        email: '',
        commission: 0,
      });
    }
  }, [editingProvider, isOpen]);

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
        <div className="sticky top-0 z-10 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center">
              <div className="bg-white/20 rounded-full p-3 mr-4">
                <span className="text-2xl">🏢</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">{editingProvider ? 'Editar Proveedor' : 'Nuevo Proveedor'}</h2>
                <p className="text-blue-100 mt-1">Gestiona la información del proveedor</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-blue-100 border border-blue-300 rounded-lg hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-medium transition-all shadow-lg hover:shadow-xl"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                )}
                <span>💾</span>
                <span className="ml-2">{loading ? (editingProvider ? 'Actualizando...' : 'Creando...') : (editingProvider ? 'Actualizar' : 'Crear')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-8">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl border border-blue-200 dark:border-blue-800">
              <div className="flex items-center mb-6">
                <div className="bg-blue-100 dark:bg-blue-800 rounded-full p-3 mr-4">
                  <span className="text-blue-600 dark:text-blue-400 text-2xl">📋</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Información del Proveedor</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Completa los datos básicos del proveedor</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nombre del Proveedor</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: Transportes XYZ"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Persona de Contacto</label>
                  <input
                    type="text"
                    value={form.contact}
                    onChange={(e) => setForm({...form, contact: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: Juan Pérez"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Teléfono</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({...form, phone: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: +52 55 1234 5678"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: contacto@proveedor.com"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Comisión (%)</label>
                  <input
                    type="number"
                    value={form.commission}
                    onChange={(e) => setForm({...form, commission: Number(e.target.value)})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: 15"
                    min="0"
                    max="100"
                    step="0.1"
                    required
                  />
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Porcentaje de comisión que recibe el proveedor por cada reserva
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