'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import io, { Socket } from 'socket.io-client';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import { useAdminData } from '../../components/admin/hooks/useAdminData';
import BookingsTab from '../../components/admin/tabs/BookingsTab';
import ProvidersTab from '../../components/admin/tabs/ProvidersTab';
import FleetsTab from '../../components/admin/tabs/FleetsTab';
import VehiclesTab from '../../components/admin/tabs/VehiclesTab';
import DriversTab from '../../components/admin/tabs/DriversTab';
import ReportsTab from '../../components/admin/tabs/ReportsTab';
import AirportsTab from '../../components/admin/tabs/AirportsTab';
import HotelsTab from '../../components/admin/tabs/HotelsTab';
import ZonesTab from '../../components/admin/tabs/ZonesTab';
import PlatformConfigTab from '../../components/admin/tabs/PlatformConfigTab';
import ProviderModal from '../../components/admin/modals/ProviderModal';
import VehicleModal from '../../components/admin/modals/VehicleModal';
import VehicleDetailsModal from '../../components/admin/modals/VehicleDetailsModal';
import DriverModal from '../../components/admin/modals/DriverModal';
import FleetModal from '../../components/admin/modals/FleetModal';
import ProviderConfigModal from '../../components/admin/modals/ProviderConfigModal';
import AirportModal from '../../components/admin/modals/AirportModal';
import HotelModal from '../../components/admin/modals/HotelModal';
import ZoneModal from '../../components/admin/modals/ZoneModal';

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
  licensePlate?: string;
}

interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  status: string;
  totalClient: number;
  createdAt: string;
}

interface Airport {
  id: string;
  name: string;
  code: string;
  city: string;
  country: string;
}

interface Hotel {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
}

interface Zone {
  id: string;
  name: string;
  city: string;
  country: string;
}

interface User {
  id: string;
  email: string;
  role: 'ADMIN' | 'SUPER_ADMIN' | 'PROVIDER';
  providerId?: string;
}

interface Notification {
  id: string;
  customerName: string;
  customerEmail: string;
  totalClient: number;
  createdAt: string;
  message: string;
}

export default function AdminPage() {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<string>('bookings');
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Modal states
  const [showProviderModal, setShowProviderModal] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);
  const [loadingProviderModal, setLoadingProviderModal] = useState(false);

  const [showVehicleModal, setShowVehicleModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<any>(null);
  const [showVehicleDetails, setShowVehicleDetails] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  const [loadingVehicleModal, setLoadingVehicleModal] = useState(false);

  const [showDriverModal, setShowDriverModal] = useState(false);
  const [editingDriver, setEditingDriver] = useState<any>(null);
  const [loadingDriverModal, setLoadingDriverModal] = useState(false);

  const [showFleetModal, setShowFleetModal] = useState(false);
  const [editingFleet, setEditingFleet] = useState<any>(null);
  const [loadingFleetModal, setLoadingFleetModal] = useState(false);

  const [showProviderConfigModal, setShowProviderConfigModal] = useState(false);
  const [configuringProvider, setConfiguringProvider] = useState<Provider | null>(null);
  const [loadingProviderConfigModal, setLoadingProviderConfigModal] = useState(false);

  const [showAirportModal, setShowAirportModal] = useState(false);
  const [editingAirport, setEditingAirport] = useState<any>(null);
  const [showHotelModal, setShowHotelModal] = useState(false);
  const [editingHotel, setEditingHotel] = useState<any>(null);
  const [showZoneModal, setShowZoneModal] = useState(false);
  const [editingZone, setEditingZone] = useState<any>(null);

  const [loadingAirportModal, setLoadingAirportModal] = useState(false);
  const [loadingHotelModal, setLoadingHotelModal] = useState(false);
  const [loadingZoneModal, setLoadingZoneModal] = useState(false);

  const {
    providers,
    vehicles,
    drivers,
    fleets,
    bookings,
    airports,
    hotels,
    zones,
    loading,
    unconfirmedBookings,
    fetchData,
    handleCreateProvider: createProvider,
    handleEditProvider: editProvider,
    handleDeleteProvider: deleteProvider,
    handleCreateVehicle,
    handleEditVehicle,
    handleDeleteVehicle,
    handleCreateDriver,
    handleEditDriver,
    handleDeleteDriver,
    handleCreateFleet,
    handleEditFleet,
    handleDeleteFleet,
    handleCreateAirport,
    handleEditAirport,
    handleDeleteAirport,
    handleCreateHotel,
    handleEditHotel,
    handleDeleteHotel,
    handleCreateZone,
    handleEditZone,
    handleDeleteZone,
    assignBooking,
    completeBooking,
    rejectBooking,
    reviveBooking,
    generateVoucher,
    handleCleanOperationalData,
    handleCreateUser,
    handleResetProviderPassword,
    handleResendProviderCredentials,
  } = useAdminData(user);

  // Check authentication
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      window.location.href = '/login';
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    setIsAuthenticated(true);

    // Set default tab based on user role
    if (parsedUser.role === 'PROVIDER') {
      setActiveTab('bookings');
    }
  }, []);

  // Socket connection for real-time notifications
  useEffect(() => {
    if (isAuthenticated && user && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN')) {
      const socketConnection = io(process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001');
      setSocket(socketConnection);

      socketConnection.emit('join-admin');

      socketConnection.on('new-booking', (notification: Notification) => {
        setNotifications(prev => [notification, ...prev]);

        // Refresh bookings data
        fetchData();

        // Show toast notification
        toast.success(`Nueva reserva: ${notification.customerName}`, {
          duration: 6000,
          icon: '🚗',
          style: {
            background: '#10b981',
            color: '#fff',
          },
        });

        // Show browser notification if supported
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Nueva Reserva', {
            body: notification.message,
            icon: '/favicon.ico'
          });
        }
      });

      return () => {
        socketConnection.disconnect();
      };
    }
  }, [isAuthenticated, user]);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Check if current tab is allowed for user role and permissions
  useEffect(() => {
    if (user && providers.length > 0) {
      const currentUserProvider = user.role === 'PROVIDER' && user.providerId
        ? providers.find(p => p.id === user.providerId)
        : null;

      const isTabAllowed = (tabId: string) => {
        if (user.role === 'SUPER_ADMIN') {
          return ['bookings', 'providers', 'fleets', 'vehicles', 'drivers', 'reports', 'airports', 'hotels', 'zones', 'platform-config'].includes(tabId);
        }
        if (user.role === 'ADMIN') {
          return ['bookings', 'providers', 'fleets', 'vehicles', 'drivers', 'reports', 'airports', 'hotels', 'zones'].includes(tabId);
        }
        if (user.role === 'PROVIDER' && currentUserProvider) {
          if (tabId === 'bookings') return currentUserProvider.canManageBookings === true;
          if (tabId === 'fleets') return currentUserProvider.canManageVehicles === true;
          if (tabId === 'vehicles') return currentUserProvider.canManageVehicles === true;
          if (tabId === 'drivers') return currentUserProvider.canManageDrivers === true;
          if (tabId === 'reports') return currentUserProvider.canViewReports === true;
          return false;
        }
        return false;
      };

      if (!activeTab || !isTabAllowed(activeTab)) {
        // Set default tab based on permissions
        if (user.role === 'PROVIDER' && currentUserProvider) {
          if (currentUserProvider.canManageBookings) {
            setActiveTab('bookings');
          } else if (currentUserProvider.canManageVehicles) {
            setActiveTab('fleets');
          } else if (currentUserProvider.canManageDrivers) {
            setActiveTab('drivers');
          } else if (currentUserProvider.canViewReports) {
            setActiveTab('reports');
          } else {
            // If no permissions, they shouldn't be able to access admin panel
            setActiveTab('bookings'); // fallback
          }
        } else {
          // For ADMIN and SUPER_ADMIN, keep current tab or default to bookings
          if (!['bookings', 'providers', 'fleets', 'vehicles', 'drivers', 'reports', 'airports', 'hotels', 'zones', 'platform-config'].includes(activeTab)) {
            setActiveTab('bookings');
          }
        }
      }
    }
  }, [user, activeTab, providers]);

  // Helper functions
  const showConfirmation = (message: string, action: () => void) => {
    // For now, just execute the action. In a real app, you'd show a confirmation modal
    action();
  };

  const showMessage = (title: string, content: string, type: 'success' | 'error' | 'warning' = 'success', details?: string) => {
    let message = `${title}: ${content}`;
    if (details) {
      message += `\n${details}`;
    }

    const toastConfig = {
      duration: type === 'error' ? 5000 : 4000,
      style: {
        background: type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#f59e0b',
        color: '#fff',
        whiteSpace: 'pre-line' as const,
      },
    };

    switch (type) {
      case 'success':
        toast.success(message, {
          ...toastConfig,
          icon: '✅',
        });
        break;
      case 'error':
        toast.error(message, {
          ...toastConfig,
          icon: '❌',
        });
        break;
      case 'warning':
        toast(message, {
          ...toastConfig,
          icon: '⚠️',
        });
        break;
    }
  };

  // Modal handlers
  const handleShowProviderModal = () => {
    setEditingProvider(null);
    setShowProviderModal(true);
  };

  const handleEditProviderClick = (provider: Provider) => {
    setEditingProvider(provider);
    setShowProviderModal(true);
  };

  const handleSaveProvider = async (formData: { name: string; contact: string; phone?: string; email?: string; commission: number }) => {
    setLoadingProviderModal(true);
    try {
      const result = editingProvider
        ? await editProvider(editingProvider.id, formData)
        : await createProvider(formData);
      setLoadingProviderModal(false);

      if (result.success) {
        const providerName = editingProvider?.name || formData.name;
        showMessage(
          editingProvider ? 'Proveedor Actualizado' : 'Proveedor Creado',
          editingProvider ? 'El proveedor ha sido actualizado exitosamente.' : 'El proveedor ha sido creado exitosamente.',
          'success',
          `Proveedor: ${providerName}`
        );
      } else {
        showMessage('Error', result.message || 'Error al guardar proveedor', 'error');
      }

      return result;
    } catch (error) {
      setLoadingProviderModal(false);
      showMessage('Error', 'Error al guardar proveedor', 'error');
      return { success: false, message: 'Error al guardar proveedor' };
    }
  };

  const handleSaveAirport = async (formData: { name: string; code: string; city: string; country: string }) => {
    setLoadingAirportModal(true);
    try {
      const result = editingAirport
        ? await handleEditAirport(editingAirport.id, formData)
        : await handleCreateAirport(formData);
      setLoadingAirportModal(false);
      return result;
    } catch (error) {
      setLoadingAirportModal(false);
      return { success: false, message: 'Error al guardar aeropuerto' };
    }
  };

  const handleSaveHotel = async (formData: { name: string; address: string; city: string; country: string }) => {
    setLoadingHotelModal(true);
    try {
      const result = editingHotel
        ? await handleEditHotel(editingHotel.id, formData)
        : await handleCreateHotel(formData);
      setLoadingHotelModal(false);
      return result;
    } catch (error) {
      setLoadingHotelModal(false);
      return { success: false, message: 'Error al guardar hotel' };
    }
  };

  const handleSaveZone = async (formData: { name: string; city: string; country: string }) => {
    setLoadingZoneModal(true);
    try {
      const result = editingZone
        ? await handleEditZone(editingZone.id, formData)
        : await handleCreateZone(formData);
      setLoadingZoneModal(false);
      return result;
    } catch (error) {
      setLoadingZoneModal(false);
      return { success: false, message: 'Error al guardar zona' };
    }
  };

  const handleSaveVehicle = async (formData: { providerId: string; type: string; capacity: number; licensePlate?: string }) => {
    setLoadingVehicleModal(true);
    try {
      const result = editingVehicle
        ? await handleEditVehicle(editingVehicle.id, formData)
        : await handleCreateVehicle(formData);
      setLoadingVehicleModal(false);

      if (result.success) {
        const vehicleInfo = editingVehicle?.licensePlate || formData.licensePlate || `Tipo: ${editingVehicle?.type || formData.type}`;
        showMessage(
          editingVehicle ? 'Vehículo Actualizado' : 'Vehículo Creado',
          editingVehicle ? 'El vehículo ha sido actualizado exitosamente.' : 'El vehículo ha sido creado exitosamente.',
          'success',
          `Vehículo: ${vehicleInfo}`
        );
      } else {
        showMessage('Error', result.message || 'Error al guardar vehículo', 'error');
      }

      return result;
    } catch (error) {
      setLoadingVehicleModal(false);
      showMessage('Error', 'Error al guardar vehículo', 'error');
      return { success: false, message: 'Error al guardar vehículo' };
    }
  };

  const handleSaveProviderConfig = async (configData: {
    isActive: boolean;
    userEmail: string;
    userPassword: string;
    smtpHost: string;
    smtpPort: number;
    smtpUser: string;
    smtpPassword: string;
    smtpSecure: boolean;
    canManageBookings: boolean;
    canManageVehicles: boolean;
    canManageDrivers: boolean;
    canViewReports: boolean;
    canSendEmails: boolean;
  }) => {
    setLoadingProviderConfigModal(true);
    try {
      const result = await editProvider(configuringProvider!.id, configData);
      setLoadingProviderConfigModal(false);
      if (result.success && (result as any).data) {
        // Update the configuringProvider with the returned updated data
        setConfiguringProvider((result as any).data);
        showMessage(
          'Configuración Guardada',
          'La configuración del proveedor ha sido actualizada exitosamente.',
          'success',
          `Proveedor: ${configuringProvider?.name}`
        );
      } else {
        showMessage('Error', result.message || 'Error al guardar configuración', 'error');
      }
      return result;
    } catch (error) {
      setLoadingProviderConfigModal(false);
      showMessage('Error', 'Error al guardar configuración', 'error');
      return { success: false, message: 'Error al guardar configuración' };
    }
  };

  const handleResetPassword = async (providerId: string) => {
    const result = await handleResetProviderPassword(providerId);
    if (result.success) {
      showMessage(
        'Contraseña Reseteada',
        'La contraseña del proveedor ha sido reseteada exitosamente.',
        'success',
        `Se ha enviado un email con las nuevas credenciales.`
      );
    } else {
      showMessage('Error', result.message || 'Error al resetear la contraseña', 'error');
    }
    return result;
  };

  const handleResendCredentials = async (providerId: string) => {
    const result = await handleResendProviderCredentials(providerId);
    if (result.success) {
      showMessage(
        'Credenciales Reenviadas',
        'Las credenciales del proveedor han sido reenviadas exitosamente.',
        'success',
        `Se ha enviado un email con la información de acceso.`
      );
    } else {
      showMessage('Error', result.message || 'Error al reenviar las credenciales', 'error');
    }
    return result;
  };

  const handleViewProviderDetails = (provider: Provider) => {
    // TODO: Show provider details modal
    console.log('View provider details', provider);
  };

  // Delete handlers with notifications
  const handleDeleteProviderWithNotification = async (id: string) => {
    const providerToDelete = providers.find(p => p.id === id);
    const result = await deleteProvider(id);
    if (result.success) {
      showMessage(
        'Proveedor Eliminado',
        'El proveedor ha sido eliminado exitosamente.',
        'success',
        `Proveedor: ${providerToDelete?.name || 'Desconocido'}`
      );
    } else {
      showMessage('Error', result.message || 'Error al eliminar proveedor', 'error');
    }
  };

  const handleDeleteFleetWithNotification = async (id: string) => {
    const fleetToDelete = fleets.find(f => f.id === id);
    const result = await handleDeleteFleet(id);
    if (result.success) {
      showMessage(
        'Flota Eliminada',
        'La flota ha sido eliminada exitosamente.',
        'success',
        `Flota: ${fleetToDelete?.name || 'Desconocida'}`
      );
    } else {
      showMessage('Error', result.message || 'Error al eliminar flota', 'error');
    }
  };

  const handleDeleteDriverWithNotification = async (id: string) => {
    const driverToDelete = drivers.find(d => d.id === id);
    const result = await handleDeleteDriver(id);
    if (result.success) {
      showMessage(
        'Chofer Eliminado',
        'El chofer ha sido eliminado exitosamente.',
        'success',
        `Chofer: ${driverToDelete?.name || 'Desconocido'}`
      );
    } else {
      showMessage('Error', result.message || 'Error al eliminar chofer', 'error');
    }
  };

  const handleDeleteVehicleWithNotification = async (id: string) => {
    const vehicleToDelete = vehicles.find(v => v.id === id);
    const result = await handleDeleteVehicle(id);
    if (result.success) {
      const vehicleInfo = vehicleToDelete?.licensePlate || `Tipo: ${vehicleToDelete?.type}`;
      showMessage(
        'Vehículo Eliminado',
        'El vehículo ha sido eliminado exitosamente.',
        'success',
        `Vehículo: ${vehicleInfo}`
      );
    } else {
      showMessage('Error', result.message || 'Error al eliminar vehículo', 'error');
    }
  };


  // Vehicle handlers
  const handleShowVehicleModal = () => {
    setEditingVehicle(null);
    setShowVehicleModal(true);
  };

  const handleEditVehicleClick = (vehicle: any) => {
    setEditingVehicle(vehicle);
    setShowVehicleModal(true);
  };

  const handleViewVehicleDetails = (vehicle: any) => {
    setSelectedVehicle(vehicle);
    setShowVehicleDetails(true);
  };

  // Driver handlers
  const handleShowDriverModal = () => {
    setEditingDriver(null);
    setShowDriverModal(true);
  };

  const handleEditDriverClick = (driver: any) => {
    setEditingDriver(driver);
    setShowDriverModal(true);
  };

  // Fleet handlers
  const handleShowFleetModal = () => {
    setEditingFleet(null);
    setShowFleetModal(true);
  };

  const handleEditFleetClick = (fleet: any) => {
    setEditingFleet(fleet);
    setShowFleetModal(true);
  };

  const handleSaveDriver = async (formData: { providerId: string; name: string; phone: string; email?: string; license?: string }) => {
    setLoadingDriverModal(true);
    try {
      const result = editingDriver
        ? await handleEditDriver(editingDriver.id, formData)
        : await handleCreateDriver(formData);
      setLoadingDriverModal(false);

      if (result.success) {
        const driverName = editingDriver?.name || formData.name;
        showMessage(
          editingDriver ? 'Chofer Actualizado' : 'Chofer Creado',
          editingDriver ? 'El chofer ha sido actualizado exitosamente.' : 'El chofer ha sido creado exitosamente.',
          'success',
          `Chofer: ${driverName}`
        );
      } else {
        showMessage('Error', result.message || 'Error al guardar chofer', 'error');
      }

      return result;
    } catch (error) {
      setLoadingDriverModal(false);
      showMessage('Error', 'Error al guardar chofer', 'error');
      return { success: false, message: 'Error al guardar chofer' };
    }
  };

  const handleSaveFleet = async (formData: { providerId: string; name: string; description?: string }) => {
    setLoadingFleetModal(true);
    try {
      const result = editingFleet
        ? await handleEditFleet(editingFleet.id, formData)
        : await handleCreateFleet(formData);
      setLoadingFleetModal(false);

      if (result.success) {
        const fleetName = editingFleet?.name || formData.name;
        showMessage(
          editingFleet ? 'Flota Actualizada' : 'Flota Creada',
          editingFleet ? 'La flota ha sido actualizada exitosamente.' : 'La flota ha sido creada exitosamente.',
          'success',
          `Flota: ${fleetName}`
        );
      } else {
        showMessage('Error', result.message || 'Error al guardar flota', 'error');
      }

      return result;
    } catch (error) {
      setLoadingFleetModal(false);
      showMessage('Error', 'Error al guardar flota', 'error');
      return { success: false, message: 'Error al guardar flota' };
    }
  };

  // Provider config handlers
  const handleConfigureProvider = (provider: Provider) => {
    setConfiguringProvider(provider);
    setShowProviderConfigModal(true);
  };

  // Airport handlers
  const handleShowAirportModal = () => {
    setEditingAirport(null);
    setShowAirportModal(true);
  };

  const handleEditAirportClick = (airport: any) => {
    setEditingAirport(airport);
    setShowAirportModal(true);
  };

  // Hotel handlers
  const handleShowHotelModal = () => {
    setEditingHotel(null);
    setShowHotelModal(true);
  };

  const handleEditHotelClick = (hotel: any) => {
    setEditingHotel(hotel);
    setShowHotelModal(true);
  };

  // Zone handlers
  const handleShowZoneModal = () => {
    setEditingZone(null);
    setShowZoneModal(true);
  };

  const handleEditZoneClick = (zone: any) => {
    setEditingZone(zone);
    setShowZoneModal(true);
  };

  // Booking handlers
  const openCancelModal = (bookingId: string) => {
    // TODO: Implement cancel modal
    console.log('Cancel booking', bookingId);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'bookings':
        return (
          <BookingsTab
            user={user}
            bookings={bookings}
            vehicles={vehicles}
            providers={providers}
            loading={loading}
            assignBooking={assignBooking}
            completeBooking={completeBooking}
            rejectBooking={rejectBooking}
            reviveBooking={reviveBooking}
            generateVoucher={generateVoucher}
            showMessage={showMessage}
            openCancelModal={openCancelModal}
          />
        );
      case 'providers':
        return (
          <ProvidersTab
            providers={providers}
            vehicles={vehicles}
            showProviderModal={handleShowProviderModal}
            handleEditProviderClick={handleEditProviderClick}
            handleConfigureProvider={handleConfigureProvider}
            handleDeleteProvider={handleDeleteProviderWithNotification}
            handleViewProviderDetails={handleViewProviderDetails}
            showMessage={showMessage}
            showConfirmation={showConfirmation}
          />
        );
      case 'fleets':
        return (
          <FleetsTab
            fleets={fleets}
            providers={providers}
            user={user}
            showFleetModal={handleShowFleetModal}
            handleEditFleetClick={handleEditFleetClick}
            handleDeleteFleet={handleDeleteFleetWithNotification}
            handleViewFleetDetails={() => {}} // TODO: Implement view fleet details
            showMessage={showMessage}
            showConfirmation={showConfirmation}
          />
        );
      case 'vehicles':
        return (
          <VehiclesTab
            user={user}
            vehicles={vehicles}
            providers={providers}
            showVehicleModal={handleShowVehicleModal}
            handleEditVehicleClick={handleEditVehicleClick}
            handleDeleteVehicle={handleDeleteVehicleWithNotification}
            handleViewVehicleDetails={handleViewVehicleDetails}
            showMessage={showMessage}
            showConfirmation={showConfirmation}
          />
        );
      case 'drivers':
        return (
          <DriversTab
            drivers={drivers}
            providers={providers}
            showDriverModal={handleShowDriverModal}
            handleEditDriverClick={handleEditDriverClick}
            handleDeleteDriver={handleDeleteDriverWithNotification}
            showMessage={showMessage}
            showConfirmation={showConfirmation}
          />
        );
      case 'reports':
        return (
          <ReportsTab
            user={user}
          />
        );
      case 'airports':
        return (
          <AirportsTab
            airports={airports}
            showAirportModal={handleShowAirportModal}
            handleEditAirportClick={handleEditAirportClick}
            handleDeleteAirport={handleDeleteAirport}
            showMessage={showMessage}
            showConfirmation={showConfirmation}
          />
        );
      case 'hotels':
        return (
          <HotelsTab
            hotels={hotels}
            showHotelModal={handleShowHotelModal}
            handleEditHotelClick={handleEditHotelClick}
            handleDeleteHotel={handleDeleteHotel}
            showMessage={showMessage}
            showConfirmation={showConfirmation}
          />
        );
      case 'zones':
        return (
          <ZonesTab
            zones={zones}
            showZoneModal={handleShowZoneModal}
            handleEditZoneClick={handleEditZoneClick}
            handleDeleteZone={handleDeleteZone}
            showMessage={showMessage}
            showConfirmation={showConfirmation}
          />
        );
      case 'platform-config':
        return (
          <PlatformConfigTab
            handleCleanOperationalData={handleCleanOperationalData}
            handleCreateUser={handleCreateUser}
            showMessage={showMessage}
          />
        );
      default:
        return <div>Tab not implemented yet</div>;
    }
  };

  if (!isAuthenticated || !user) {
    return <div>Loading...</div>;
  }

  // Find the current user's provider data if they are a provider
  const currentUserProvider = user?.role === 'PROVIDER' && user.providerId
    ? providers.find(p => p.id === user.providerId)
    : null;

  return (
    <>
      <AdminLayout
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        provider={currentUserProvider}
        unconfirmedBookings={unconfirmedBookings}
        showNotifications={showNotifications}
        setShowNotifications={setShowNotifications}
        notifications={notifications}
      >
        {renderTabContent()}
      </AdminLayout>

      <ProviderModal
        isOpen={showProviderModal}
        onClose={() => setShowProviderModal(false)}
        editingProvider={editingProvider}
        onSave={handleSaveProvider}
        loading={loadingProviderModal}
      />

      <VehicleModal
        isOpen={showVehicleModal}
        onClose={() => setShowVehicleModal(false)}
        editingVehicle={editingVehicle}
        user={user}
        providers={providers}
        onSave={handleSaveVehicle}
        loading={loadingVehicleModal}
      />

      <VehicleDetailsModal
        isOpen={showVehicleDetails}
        onClose={() => setShowVehicleDetails(false)}
        vehicle={selectedVehicle}
        providers={providers}
      />

      <DriverModal
        isOpen={showDriverModal}
        onClose={() => setShowDriverModal(false)}
        editingDriver={editingDriver}
        user={user}
        providers={providers}
        onSave={handleSaveDriver}
        loading={loadingDriverModal}
      />

      <FleetModal
        isOpen={showFleetModal}
        onClose={() => setShowFleetModal(false)}
        editingFleet={editingFleet}
        user={user}
        providers={providers}
        onSave={handleSaveFleet}
        loading={loadingFleetModal}
      />

      <ProviderConfigModal
        isOpen={showProviderConfigModal}
        onClose={() => setShowProviderConfigModal(false)}
        provider={configuringProvider}
        onSave={handleSaveProviderConfig}
        onResetPassword={handleResetProviderPassword}
        onResendCredentials={handleResendProviderCredentials}
        loading={loadingProviderConfigModal}
      />

      <AirportModal
        isOpen={showAirportModal}
        onClose={() => setShowAirportModal(false)}
        editingAirport={editingAirport}
        onSave={handleSaveAirport}
        loading={loadingAirportModal}
      />

      <HotelModal
        isOpen={showHotelModal}
        onClose={() => setShowHotelModal(false)}
        editingHotel={editingHotel}
        onSave={handleSaveHotel}
        loading={loadingHotelModal}
      />

      <ZoneModal
        isOpen={showZoneModal}
        onClose={() => setShowZoneModal(false)}
        editingZone={editingZone}
        onSave={handleSaveZone}
        loading={loadingZoneModal}
      />
    </>
  );
}