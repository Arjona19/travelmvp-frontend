'use client';

import { useState, useEffect } from 'react';

interface Airport {
  id: string;
  name: string;
  code: string;
  city: string;
  country: string;
}

interface AirportModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingAirport: Airport | null;
  onSave: (formData: { name: string; code: string; city: string; country: string }) => Promise<{ success: boolean; message: string }>;
  loading: boolean;
}

export default function AirportModal({
  isOpen,
  onClose,
  editingAirport,
  onSave,
  loading,
}: AirportModalProps) {
  const [form, setForm] = useState({
    name: '',
    code: '',
    city: '',
    country: '',
  });

  useEffect(() => {
    if (editingAirport) {
      setForm({
        name: editingAirport.name,
        code: editingAirport.code,
        city: editingAirport.city,
        country: editingAirport.country,
      });
    } else {
      setForm({
        name: '',
        code: '',
        city: '',
        country: '',
      });
    }
  }, [editingAirport, isOpen]);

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
        <div className="sticky top-0 z-10 bg-gradient-to-r from-sky-600 to-blue-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center">
              <div className="bg-white/20 rounded-full p-3 mr-4">
                <span className="text-2xl">✈️</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">{editingAirport ? 'Editar Aeropuerto' : 'Nuevo Aeropuerto'}</h2>
                <p className="text-sky-100 mt-1">Gestiona la información del aeropuerto</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-sky-100 border border-sky-300 rounded-lg hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="px-4 py-2 bg-white text-sky-600 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-medium transition-all shadow-lg hover:shadow-xl"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-sky-600 mr-2"></div>
                )}
                <span>💾</span>
                <span className="ml-2">{loading ? (editingAirport ? 'Actualizando...' : 'Creando...') : (editingAirport ? 'Actualizar' : 'Crear')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-8">
            <div className="bg-gradient-to-br from-sky-50 to-blue-50 dark:from-sky-900/20 dark:to-blue-900/20 p-6 rounded-xl border border-sky-200 dark:border-sky-800">
              <div className="flex items-center mb-6">
                <div className="bg-sky-100 dark:bg-sky-800 rounded-full p-3 mr-4">
                  <span className="text-sky-600 dark:text-sky-400 text-2xl">🛩️</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Información del Aeropuerto</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Completa los datos del aeropuerto</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nombre del Aeropuerto</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: Aeropuerto Internacional de la Ciudad de México"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Código IATA</label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({...form, code: e.target.value.toUpperCase()})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
                    placeholder="Ej: MEX"
                    maxLength={3}
                    required
                  />
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Código de 3 letras (se convertirá a mayúsculas)
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Ciudad</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({...form, city: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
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
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors"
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