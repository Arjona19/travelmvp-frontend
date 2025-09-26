'use client';

import { useState, useEffect } from 'react';

interface Hotel {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
}

interface HotelModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingHotel: Hotel | null;
  onSave: (formData: { name: string; address: string; city: string; country: string }) => Promise<{ success: boolean; message: string }>;
  loading: boolean;
}

export default function HotelModal({
  isOpen,
  onClose,
  editingHotel,
  onSave,
  loading,
}: HotelModalProps) {
  const [form, setForm] = useState({
    name: '',
    address: '',
    city: '',
    country: '',
  });

  useEffect(() => {
    if (editingHotel) {
      setForm({
        name: editingHotel.name,
        address: editingHotel.address,
        city: editingHotel.city,
        country: editingHotel.country,
      });
    } else {
      setForm({
        name: '',
        address: '',
        city: '',
        country: '',
      });
    }
  }, [editingHotel, isOpen]);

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
        <div className="sticky top-0 z-10 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center">
              <div className="bg-white/20 rounded-full p-3 mr-4">
                <span className="text-2xl">🏨</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">{editingHotel ? 'Editar Hotel' : 'Nuevo Hotel'}</h2>
                <p className="text-indigo-100 mt-1">Gestiona la información del hotel</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-indigo-100 border border-indigo-300 rounded-lg hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 bg-white text-indigo-600 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-medium transition-all shadow-lg hover:shadow-xl"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600 mr-2"></div>
                )}
                <span>💾</span>
                <span className="ml-2">{loading ? (editingHotel ? 'Actualizando...' : 'Creando...') : (editingHotel ? 'Actualizar' : 'Crear')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-8">
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-6 rounded-xl border border-indigo-200 dark:border-indigo-800">
              <div className="flex items-center mb-6">
                <div className="bg-indigo-100 dark:bg-indigo-800 rounded-full p-3 mr-4">
                  <span className="text-indigo-600 dark:text-indigo-400 text-2xl">🏩</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Información del Hotel</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Completa los datos del hotel</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nombre del Hotel</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: Hotel Zocalo Central"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Dirección Completa</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({...form, address: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: Calle 5 de Mayo 45, Centro Histórico"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Ciudad</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({...form, city: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: Ciudad de México"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">País</label>
                  <input
                    type="text"
                    value={form.country}
                    onChange={(e) => setForm({...form, country: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: México"
                    required
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}