'use client';

import { useState } from 'react';

interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  status: string;
  totalClient: number;
  createdAt: string;
}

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
interface BookingsTabProps {
  user: User | null;
  bookings: Booking[];
  vehicles: Vehicle[];
  providers: Provider[];
  loading: boolean;
  assignBooking: (bookingId: string, providerId: string, vehicleId?: string, driverId?: string) => Promise<{ success: boolean; message: string }>;
  completeBooking: (bookingId: string) => Promise<{ success: boolean; message: string }>;
  rejectBooking: (bookingId: string, reason: string) => Promise<{ success: boolean; message: string }>;
  reviveBooking: (bookingId: string) => Promise<{ success: boolean; message: string }>;
  generateVoucher: (booking: Booking) => Promise<{ success: boolean; message: string }>;
  showMessage: (title: string, content: string, type?: 'success' | 'error' | 'warning') => void;
  openCancelModal: (bookingId: string) => void;
}
export default function BookingsTab({
  user,
  bookings,
  vehicles,
  providers,
  loading,
  assignBooking,
  completeBooking,
  rejectBooking,
  reviveBooking,
  generateVoucher,
  showMessage,
  openCancelModal,
}: BookingsTabProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [bookingToReject, setBookingToReject] = useState<string | null>(null);

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = searchTerm === '' ||
      booking.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.customerEmail.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === '' || booking.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleAssignBooking = async (bookingId: string, providerIdOrVehicleId: string, isProviderAssignment: boolean = false) => {
    if (isProviderAssignment) {
      // Admin assigning to provider only
      const result = await assignBooking(bookingId, providerIdOrVehicleId);
      showMessage(result.success ? 'Éxito' : 'Error', result.message, result.success ? 'success' : 'error');
    } else {
      // Provider assigning vehicle (or admin assigning full)
      const vehicle = vehicles.find(v => v.id === providerIdOrVehicleId);
      if (vehicle) {
        const result = await assignBooking(bookingId, vehicle.providerId, vehicle.id);
        showMessage(result.success ? 'Éxito' : 'Error', result.message, result.success ? 'success' : 'error');
      }
    }
  };

  const handleCompleteBooking = async (bookingId: string) => {
    const result = await completeBooking(bookingId);
    showMessage(result.success ? 'Éxito' : 'Error', result.message, result.success ? 'success' : 'error');
  };

  const handleReviveBooking = async (bookingId: string) => {
    const result = await reviveBooking(bookingId);
    showMessage(result.success ? 'Éxito' : 'Error', result.message, result.success ? 'success' : 'error');
  };

  const handleGenerateVoucher = async (booking: Booking) => {
    const result = await generateVoucher(booking);
    showMessage(result.success ? 'Éxito' : 'Error', result.message, result.success ? 'success' : 'error');
  };

  const openRejectModal = (bookingId: string) => {
    setBookingToReject(bookingId);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const handleRejectBooking = async () => {
    if (!bookingToReject || !rejectReason.trim()) {
      showMessage('Error', 'Debe proporcionar un motivo de rechazo', 'error');
      return;
    }

    const result = await rejectBooking(bookingToReject, rejectReason);
    showMessage(result.success ? 'Éxito' : 'Error', result.message, result.success ? 'success' : 'error');

    if (result.success) {
      setShowRejectModal(false);
      setBookingToReject(null);
      setRejectReason('');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-600">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            {user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN' ? 'Gestión de Reservas' : 'Mis Reservas Asignadas'}
          </h2>
          {user?.role === 'PROVIDER' && (
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Proveedor: {providers.find(p => p.id === user.providerId)?.name}
            </div>
          )}
        </div>

        {/* Search and Filters */}
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex-1 min-w-64">
            <input
              type="text"
              placeholder="Buscar por nombre o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">Todos los estados</option>
              <option value="PENDING">Pendiente</option>
              <option value="CONFIRMED">Confirmada</option>
              <option value="COMPLETED">Completada</option>
              <option value="CANCELLED">Cancelada</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-600">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Cliente
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Email
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Total
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Fecha
              </th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-80">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
            {filteredBookings.map((booking) => (
              <tr key={booking.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700 ${booking.status === 'PENDING' ? 'bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-l-yellow-400 dark:border-l-yellow-600' : ''}`}>
                <td className="px-8 py-6 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  <div className="flex items-center">
                    {booking.status === 'PENDING' && (
                      <span className="inline-block w-2 h-2 bg-yellow-400 rounded-full mr-3 animate-pulse" title="Reserva pendiente de gestión"></span>
                    )}
                    {booking.customerName}
                  </div>
                </td>
                <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {booking.customerEmail}
                </td>
                <td className="px-8 py-6 whitespace-nowrap">
                  <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${{
                    'CONFIRMED': 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
                    'CANCELLED': 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200',
                    'COMPLETED': 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
                    'PENDING': 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200',
                    'ASSIGNED_TO_PROVIDER': 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200'
                  }[booking.status] || 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}>
                    {{
                      'CONFIRMED': 'Confirmada',
                      'CANCELLED': 'Cancelada',
                      'COMPLETED': 'Completada',
                      'PENDING': 'Pendiente',
                      'ASSIGNED_TO_PROVIDER': 'Asignada a Proveedor'
                    }[booking.status] || booking.status}
                  </span>
                </td>
                <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-medium">
                  ${booking.totalClient}
                </td>
                <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {new Date(booking.createdAt).toLocaleDateString('es-MX')}
                </td>
                <td className="px-8 py-6 whitespace-nowrap">
                  <div className="flex flex-wrap gap-2">
                    {booking.status === 'PENDING' && (user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
                      <>
                        <select
                          className="inline-flex items-center px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          onChange={(e) => {
                            const providerId = e.target.value;
                            if (providerId) {
                              handleAssignBooking(booking.id, providerId, true);
                            }
                          }}
                        >
                          <option value="">Asignar a proveedor</option>
                          {providers.map(provider => (
                            <option key={provider.id} value={provider.id}>
                              {provider.name}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => openRejectModal(booking.id)}
                          className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-orange-600 border border-transparent rounded-lg hover:bg-orange-700 transition-colors"
                        >
                          🚫 Rechazar
                        </button>
                      </>
                    )}

                    {booking.status === 'ASSIGNED_TO_PROVIDER' && user?.role === 'PROVIDER' && user.providerId && (
                      <>
                        <select
                          className="inline-flex items-center px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          onChange={(e) => {
                            const vehicleId = e.target.value;
                            if (vehicleId) {
                              handleAssignBooking(booking.id, vehicleId, false);
                            }
                          }}
                        >
                          <option value="">Asignar vehículo disponible</option>
                          {vehicles
                            .filter(v => v.providerId === user.providerId && v.status === 'AVAILABLE')
                            .map(vehicle => (
                              <option key={vehicle.id} value={vehicle.id}>
                                {vehicle.type} - {vehicle.capacity} personas
                              </option>
                            ))
                          }
                        </select>
                        <button
                          onClick={() => openRejectModal(booking.id)}
                          className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-orange-600 border border-transparent rounded-lg hover:bg-orange-700 transition-colors"
                        >
                          🚫 Rechazar
                        </button>
                      </>
                    )}

                    {booking.status === 'PENDING' && user?.role === 'PROVIDER' && user.providerId && (
                      <>
                        <select
                          className="inline-flex items-center px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          onChange={(e) => {
                            const vehicleId = e.target.value;
                            if (vehicleId) {
                              handleAssignBooking(booking.id, vehicleId, false);
                            }
                          }}
                        >
                          <option value="">Asignar mi vehículo</option>
                          {vehicles
                            .filter(v => v.providerId === user.providerId && v.status === 'AVAILABLE')
                            .map(vehicle => (
                              <option key={vehicle.id} value={vehicle.id}>
                                {vehicle.type} - {vehicle.capacity} personas
                              </option>
                            ))
                          }
                        </select>
                        <button
                          onClick={() => openRejectModal(booking.id)}
                          className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-orange-600 border border-transparent rounded-lg hover:bg-orange-700 transition-colors"
                        >
                          🚫 Rechazar
                        </button>
                      </>
                    )}

                    {booking.status === 'CONFIRMED' && (
                      <>
                        <button
                          onClick={() => handleGenerateVoucher(booking)}
                          disabled={loading}
                          className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {loading && <div className="animate-spin rounded-full h-3 w-3 border-b border-white mr-1"></div>}
                          📄 Voucher
                        </button>
                        <button
                          onClick={() => handleCompleteBooking(booking.id)}
                          className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-lg hover:bg-green-700 transition-colors"
                        >
                          ✅ Completar
                        </button>
                        <button
                          onClick={() => openCancelModal(booking.id)}
                          className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 transition-colors"
                        >
                          ❌ Cancelar
                        </button>
                      </>
                    )}

                    {booking.status === 'CANCELLED' && (
                      <button
                        onClick={() => handleReviveBooking(booking.id)}
                        className="inline-flex items-center px-3 py-2 text-sm font-medium text-white bg-purple-600 border border-transparent rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        🔄 Reactivar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredBookings.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-lg mb-2">📋</div>
            <p className="text-gray-500">No se encontraron reservas con los filtros aplicados</p>
          </div>
        )}
      </div>

      {/* Reject Booking Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center mb-4">
              <div className="bg-orange-100 dark:bg-orange-900/50 rounded-full p-2 mr-3">
                <span className="text-orange-600 dark:text-orange-400 text-xl">🚫</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Rechazar Reserva</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Por favor, indique el motivo del rechazo. Se enviará un correo al cliente informando la decisión.
            </p>
            <div className="space-y-4">
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Escriba el motivo del rechazo..."
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                rows={4}
                required
              />
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setBookingToReject(null);
                  setRejectReason('');
                }}
                className="px-4 py-2 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancelar
              </button>
              <button
                onClick={handleRejectBooking}
                disabled={loading || !rejectReason.trim()}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {loading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                )}
                {loading ? 'Rechazando...' : 'Confirmar Rechazo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}