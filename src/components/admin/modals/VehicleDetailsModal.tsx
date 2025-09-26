'use client';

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

interface VehicleDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle: Vehicle | null;
  providers: Provider[];
}

export default function VehicleDetailsModal({
  isOpen,
  onClose,
  vehicle,
  providers,
}: VehicleDetailsModalProps) {
  if (!isOpen || !vehicle) return null;

  const provider = providers.find(p => p.id === vehicle.providerId);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-2xl max-h-[95vh] flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-gradient-to-r from-gray-600 to-slate-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center">
              <div className="bg-white/20 rounded-full p-3 mr-4">
                <span className="text-2xl">🚗</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">Detalles del Vehículo</h2>
                <p className="text-gray-100 mt-1">Información completa del vehículo</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-300 hover:text-white text-2xl p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              ×
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="bg-gradient-to-br from-gray-50 to-slate-50 dark:from-gray-900/20 dark:to-slate-900/20 p-6 rounded-xl border border-gray-200 dark:border-gray-800">
              <div className="flex items-center mb-6">
                <div className="bg-gray-100 dark:bg-gray-800 rounded-full p-3 mr-4">
                  <span className="text-gray-600 dark:text-gray-400 text-2xl">📋</span>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Información del Vehículo</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Detalles técnicos y operativos</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">ID del Vehículo</label>
                    <div className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-sm text-gray-900 dark:text-white font-mono">
                      {vehicle.id}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tipo de Vehículo</label>
                    <div className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {vehicle.type === 'LUXURY' ? '🚗 Lujo' :
                       vehicle.type === 'SUBURBAN' ? '🚐 Suburban' :
                       vehicle.type === 'TRANSPORTER' ? '🚛 Transporter' :
                       vehicle.type === 'CRAFTER' ? '🚚 Crafter' :
                       vehicle.type === 'AUTOBUS' ? '🚌 Autobús' : vehicle.type}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Capacidad</label>
                    <div className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {vehicle.capacity} personas
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Estado</label>
                    <div className={`border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-sm font-medium ${
                      vehicle.status === 'AVAILABLE'
                        ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 border-green-300 dark:border-green-700'
                        : 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 border-yellow-300 dark:border-yellow-700'
                    }`}>
                      {vehicle.status === 'AVAILABLE' ? '✅ Disponible' : '⏳ Ocupado'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Placa</label>
                    <div className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-sm text-gray-900 dark:text-white font-mono">
                      {vehicle.licensePlate || 'No especificada'}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Proveedor</label>
                    <div className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {provider?.name || 'No encontrado'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}