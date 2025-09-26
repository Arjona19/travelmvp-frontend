import { useState, useEffect, useCallback } from 'react';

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
  userEmail?: string;
  hasChangedPassword?: boolean;
}

interface Vehicle {
  id: string;
  providerId: string;
  type: string;
  capacity: number;
  status: string;
  licensePlate?: string;
  fleetId?: string;
}

interface Driver {
  id: string;
  name: string;
  phone: string;
  email?: string;
  license?: string;
  providerId: string;
  createdAt: string;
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

interface Fleet {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  providerId: string;
  vehicles: Vehicle[];
  drivers: any[];
  _count: {
    vehicles: number;
    drivers: number;
  };
}

interface User {
  id: string;
  email: string;
  role: 'ADMIN' | 'SUPER_ADMIN' | 'PROVIDER';
  providerId?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export function useAdminData(user: User | null) {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [fleets, setFleets] = useState<Fleet[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(false);
  const [unconfirmedBookings, setUnconfirmedBookings] = useState<Booking[]>([]);

  const fetchData = useCallback(async () => {
    if (!user) return;

    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login';
      return;
    }
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };

    try {
      // Fetch providers - filter based on role
      if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
        const providersResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/providers`, { headers });
        const providersData: ApiResponse<Provider[]> = await providersResponse.json();
        if (providersData.success) {
          setProviders(providersData.data.map((p) => ({
            id: p.id,
            name: p.name,
            contact: p.contact,
            commission: p.commission,
            phone: p.phone,
            email: p.email,
            isActive: p.isActive,
            apiKey: p.apiKey,
            smtpHost: p.smtpHost,
            smtpPort: p.smtpPort,
            smtpUser: p.smtpUser,
            smtpPassword: p.smtpPassword,
            smtpSecure: p.smtpSecure,
            canManageBookings: p.canManageBookings,
            canManageVehicles: p.canManageVehicles,
            canManageDrivers: p.canManageDrivers,
            canViewReports: p.canViewReports,
            canSendEmails: p.canSendEmails,
            userEmail: p.userEmail,
            hasChangedPassword: p.hasChangedPassword,
          })));
        }
      } else if (user.role === 'PROVIDER' && user.providerId) {
        // For providers, only show their own provider
        const providerResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/providers/${user.providerId}`, { headers });
        const providerData = await providerResponse.json();
        if (providerData.success) {
          setProviders([{
            id: providerData.data.id,
            name: providerData.data.name,
            contact: providerData.data.contact,
            commission: providerData.data.commission,
            phone: providerData.data.phone,
            email: providerData.data.email,
            isActive: providerData.data.isActive,
            apiKey: providerData.data.apiKey,
            smtpHost: providerData.data.smtpHost,
            smtpPort: providerData.data.smtpPort,
            smtpUser: providerData.data.smtpUser,
            smtpPassword: providerData.data.smtpPassword,
            smtpSecure: providerData.data.smtpSecure,
            canManageBookings: providerData.data.canManageBookings,
            canManageVehicles: providerData.data.canManageVehicles,
            canManageDrivers: providerData.data.canManageDrivers,
            canViewReports: providerData.data.canViewReports,
            canSendEmails: providerData.data.canSendEmails,
            userEmail: providerData.data.userEmail,
            hasChangedPassword: providerData.data.hasChangedPassword,
          }]);
        }
      }

      // Fetch vehicles - filter based on role
      if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
        const vehiclesResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles`, { headers });
        const vehiclesData: ApiResponse<Vehicle[]> = await vehiclesResponse.json();
        if (vehiclesData.success) {
          setVehicles(vehiclesData.data);
        }
      } else if (user.role === 'PROVIDER' && user.providerId) {
        // For providers, only show their own vehicles
        const vehiclesResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles?providerId=${user.providerId}`, { headers });
        const vehiclesData: ApiResponse<Vehicle[]> = await vehiclesResponse.json();
        if (vehiclesData.success) {
          setVehicles(vehiclesData.data);
        }
      }

      // Fetch drivers - filter based on role
      if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
        const driversResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/drivers`, { headers });
        const driversData: ApiResponse<Driver[]> = await driversResponse.json();
        if (driversData.success) {
          setDrivers(driversData.data);
        }
      } else if (user.role === 'PROVIDER' && user.providerId) {
        // For providers, only show their own drivers
        const driversResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/drivers?providerId=${user.providerId}`, { headers });
        const driversData: ApiResponse<Driver[]> = await driversResponse.json();
        if (driversData.success) {
          setDrivers(driversData.data);
        }
      }

      // Fetch fleets - filter based on role
      if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
        const fleetsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/fleets`, { headers });
        const fleetsData: ApiResponse<Fleet[]> = await fleetsResponse.json();
        if (fleetsData.success) {
          setFleets(fleetsData.data);
        }
      } else if (user.role === 'PROVIDER' && user.providerId) {
        // For providers, only show their own fleets
        const fleetsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/fleets?providerId=${user.providerId}`, { headers });
        const fleetsData: ApiResponse<Fleet[]> = await fleetsResponse.json();
        if (fleetsData.success) {
          setFleets(fleetsData.data);
        }
      }

      // Fetch locations for ADMIN and SUPER_ADMIN
      if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
        const [airportsResponse, hotelsResponse, zonesResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/airports`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/hotels`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/zones`, { headers }),
        ]);

        const airportsData = await airportsResponse.json();
        const hotelsData = await hotelsResponse.json();
        const zonesData = await zonesResponse.json();

        if (airportsData.success) setAirports(airportsData.data);
        if (hotelsData.success) setHotels(hotelsData.data);
        if (zonesData.success) setZones(zonesData.data);
      }

      // Fetch bookings - filter based on role
      if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
        const bookingsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings`, { headers });
        const bookingsData: ApiResponse<Booking[]> = await bookingsResponse.json();
        if (bookingsData.success) {
          setBookings(bookingsData.data);

          // Update unconfirmed bookings for notifications
          const unconfirmed = bookingsData.data.filter((b: Booking) => b.status === 'PENDING');
          setUnconfirmedBookings(unconfirmed);
        }
      } else if (user.role === 'PROVIDER' && user.providerId) {
        // For providers, only show bookings assigned to their provider
        const bookingsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings?providerId=${user.providerId}`, { headers });
        const bookingsData: ApiResponse<Booking[]> = await bookingsResponse.json();
        if (bookingsData.success) {
          setBookings(bookingsData.data);

          // For providers, show their unconfirmed bookings (pending assignment or assigned to them)
          const unconfirmed = bookingsData.data.filter((b: Booking) => b.status === 'PENDING' || b.status === 'ASSIGNED_TO_PROVIDER');
          setUnconfirmedBookings(unconfirmed);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      if (error instanceof Error && error.message.includes('401')) {
        // Token expired, redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
  }, [user]);

  // CRUD Functions
  const handleCreateProvider = async (providerForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/providers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(providerForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al crear proveedor' };
      }
    } catch (error) {
      return { success: false, message: 'Error al crear proveedor' };
    }
  };

  const handleEditProvider = async (id: string, providerForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/providers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(providerForm),
      });
      const result = await response.json();
      if (response.ok && result.success) {
        fetchData();
        return { success: true, message: 'Operación exitosa', data: result.data };
      } else {
        return { success: false, message: result.message || 'Error al actualizar proveedor' };
      }
    } catch (error) {
      return { success: false, message: 'Error al actualizar proveedor' };
    }
  };

  const handleDeleteProvider = async (id: string) => {
    // Check for dependencies
    const associatedVehicles = vehicles.filter(v => v.providerId === id);
    const associatedDrivers = drivers.filter(d => d.providerId === id);
    const associatedBookings = bookings.filter(b =>
      b.status === 'ASSIGNED_TO_PROVIDER' ||
      b.status === 'CONFIRMED' ||
      b.status === 'COMPLETED'
    );

    let dependencyMessage = '';

    if (associatedVehicles.length > 0) {
      dependencyMessage += `• ${associatedVehicles.length} vehículo(s) asociado(s)\n`;
    }

    if (associatedDrivers.length > 0) {
      dependencyMessage += `• ${associatedDrivers.length} chofer(es) asociado(s)\n`;
    }

    if (associatedBookings.length > 0) {
      dependencyMessage += `• ${associatedBookings.length} reserva(s) activa(s)\n`;
    }

    // Check for users associated with this provider
    try {
      const token = localStorage.getItem('token');
      const usersResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/users?providerId=${id}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const usersData = await usersResponse.json();
      if (usersData.success && usersData.data.length > 0) {
        dependencyMessage += `• ${usersData.data.length} usuario(s) de sistema asociado(s)\n`;
      }
    } catch (error) {
      // Ignore error, continue with other checks
    }

    if (dependencyMessage) {
      return {
        success: false,
        message: `No se puede eliminar este proveedor porque tiene las siguientes dependencias:\n\n${dependencyMessage}\nDebes eliminar o reasignar estos elementos primero.`
      };
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/providers/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (response.ok && result.success) {
        fetchData();
        return { success: true, message: 'Proveedor eliminado exitosamente' };
      } else {
        return { success: false, message: result.message || 'Error al eliminar proveedor' };
      }
    } catch (error) {
      return { success: false, message: 'Error al eliminar proveedor' };
    }
  };

  const handleCreateVehicle = async (vehicleForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vehicleForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al crear vehículo' };
      }
    } catch (error) {
      return { success: false, message: 'Error al crear vehículo' };
    }
  };

  const handleEditVehicle = async (id: string, vehicleForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vehicleForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al actualizar vehículo' };
      }
    } catch (error) {
      return { success: false, message: 'Error al actualizar vehículo' };
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    // Check for dependencies - vehicles assigned to active bookings/dispatches
    const activeBookings = bookings.filter(b =>
      (b.status === 'ASSIGNED_TO_PROVIDER' || b.status === 'CONFIRMED' || b.status === 'COMPLETED')
    );

    // Check if vehicle is currently in use (BUSY status)
    const vehicle = vehicles.find(v => v.id === id);
    const isVehicleBusy = vehicle?.status === 'BUSY';

    let dependencyMessage = '';

    if (isVehicleBusy) {
      dependencyMessage += `• El vehículo está actualmente ocupado\n`;
    }

    if (activeBookings.length > 0) {
      dependencyMessage += `• ${activeBookings.length} reserva(s) activa(s) podrían estar usando este vehículo\n`;
    }

    if (dependencyMessage) {
      return {
        success: false,
        message: `No se puede eliminar este vehículo porque:\n\n${dependencyMessage}\nAsegúrate de completar o reasignar las reservas activas y que el vehículo no esté en uso.`
      };
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vehicles/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (response.ok && result.success) {
        fetchData();
        return { success: true, message: 'Vehículo eliminado exitosamente' };
      } else {
        return { success: false, message: result.message || 'Error al eliminar vehículo' };
      }
    } catch (error) {
      return { success: false, message: 'Error al eliminar vehículo' };
    }
  };

  const handleCreateDriver = async (driverForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/drivers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(driverForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al crear chofer' };
      }
    } catch (error) {
      return { success: false, message: 'Error al crear chofer' };
    }
  };

  const handleEditDriver = async (id: string, driverForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/drivers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(driverForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al actualizar chofer' };
      }
    } catch (error) {
      return { success: false, message: 'Error al actualizar chofer' };
    }
  };

  const handleDeleteDriver = async (id: string) => {
    // Check for dependencies - drivers assigned to active bookings/dispatches
    const activeBookings = bookings.filter(b =>
      b.status === 'ASSIGNED_TO_PROVIDER' || b.status === 'CONFIRMED' || b.status === 'COMPLETED'
    );

    // Check fleet assignments
    const assignedFleets = fleets.filter(fleet =>
      fleet.drivers && fleet.drivers.some((driver: any) => driver.id === id)
    );

    let dependencyMessage = '';

    if (activeBookings.length > 0) {
      dependencyMessage += `• ${activeBookings.length} reserva(s) activa(s) asignada(s)\n`;
    }

    if (assignedFleets.length > 0) {
      dependencyMessage += `• Asignado a ${assignedFleets.length} flota(s)\n`;
    }

    if (dependencyMessage) {
      return {
        success: false,
        message: `No se puede eliminar este chofer porque tiene las siguientes dependencias:\n\n${dependencyMessage}\nAsegúrate de completar o reasignar las reservas y remover las asignaciones de flota primero.`
      };
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/drivers/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (response.ok && result.success) {
        fetchData();
        return { success: true, message: 'Chofer eliminado exitosamente' };
      } else {
        return { success: false, message: result.message || 'Error al eliminar chofer' };
      }
    } catch (error) {
      return { success: false, message: 'Error al eliminar chofer' };
    }
  };

  const handleCreateFleet = async (fleetForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/fleets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fleetForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al crear flota' };
      }
    } catch (error) {
      return { success: false, message: 'Error al crear flota' };
    }
  };

  const handleEditFleet = async (id: string, fleetForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/fleets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fleetForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al actualizar flota' };
      }
    } catch (error) {
      return { success: false, message: 'Error al actualizar flota' };
    }
  };

  const handleDeleteFleet = async (id: string) => {
    // Check for dependencies - vehicles and drivers assigned to this fleet
    const fleet = fleets.find(f => f.id === id);
    const assignedVehicles = vehicles.filter(v => v.fleetId === id);
    const assignedDrivers = fleet?.drivers || [];

    let dependencyMessage = '';

    if (assignedVehicles.length > 0) {
      dependencyMessage += `• ${assignedVehicles.length} vehículo(s) asignado(s)\n`;
    }

    if (assignedDrivers.length > 0) {
      dependencyMessage += `• ${assignedDrivers.length} chofer(es) asignado(s)\n`;
    }

    if (dependencyMessage) {
      return {
        success: false,
        message: `No se puede eliminar esta flota porque tiene las siguientes dependencias:\n\n${dependencyMessage}\nDebes remover todas las asignaciones de vehículos y choferes antes de eliminar la flota.`
      };
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/fleets/${id}`, {
        method: 'DELETE',
      });
      const result = await response.json();
      if (response.ok && result.success) {
        fetchData();
        return { success: true, message: 'Flota eliminada exitosamente' };
      } else {
        return { success: false, message: result.message || 'Error al eliminar flota' };
      }
    } catch (error) {
      return { success: false, message: 'Error al eliminar flota' };
    }
  };

  const handleCreateAirport = async (airportForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/airports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(airportForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al crear aeropuerto' };
      }
    } catch (error) {
      return { success: false, message: 'Error al crear aeropuerto' };
    }
  };

  const handleEditAirport = async (id: string, airportForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/airports/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(airportForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Proveedor creado exitosamente' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al actualizar aeropuerto' };
      }
    } catch (error) {
      return { success: false, message: 'Error al actualizar aeropuerto' };
    }
  };

  const handleDeleteAirport = async (id: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/airports/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al eliminar aeropuerto' };
      }
    } catch (error) {
      return { success: false, message: 'Error al eliminar aeropuerto' };
    }
  };

  const handleCreateHotel = async (hotelForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/hotels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hotelForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al crear hotel' };
      }
    } catch (error) {
      return { success: false, message: 'Error al crear hotel' };
    }
  };

  const handleEditHotel = async (id: string, hotelForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/hotels/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hotelForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al actualizar hotel' };
      }
    } catch (error) {
      return { success: false, message: 'Error al actualizar hotel' };
    }
  };

  const handleDeleteHotel = async (id: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/hotels/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al eliminar hotel' };
      }
    } catch (error) {
      return { success: false, message: 'Error al eliminar hotel' };
    }
  };

  const handleCreateZone = async (zoneForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/zones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zoneForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al crear zona' };
      }
    } catch (error) {
      return { success: false, message: 'Error al crear zona' };
    }
  };

  const handleEditZone = async (id: string, zoneForm: any) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/zones/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zoneForm),
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al actualizar zona' };
      }
    } catch (error) {
      return { success: false, message: 'Error al actualizar zona' };
    }
  };

  const handleDeleteZone = async (id: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/zones/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchData();
        return { success: true, message: 'Operación exitosa' };
      } else {
        const errorData = await response.json();
        return { success: false, message: errorData.message || 'Error al eliminar zona' };
      }
    } catch (error) {
      return { success: false, message: 'Error al eliminar zona' };
    }
  };

  // Booking functions
  const assignBooking = async (bookingId: string, providerId: string, vehicleId?: string, driverId?: string) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const requestBody: any = {
        providerId,
      };

      // Only include vehicleId and driverId if provided
      if (vehicleId) {
        requestBody.vehicleId = vehicleId;
        requestBody.driverId = driverId || ''; // Driver can be empty for now
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}/assign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();

      if (result.success) {
        fetchData();
        const message = vehicleId
          ? 'Reserva asignada exitosamente'
          : 'Reserva asignada al proveedor exitosamente';
        return { success: true, message };
      } else {
        return { success: false, message: 'Error al asignar reserva: ' + result.message };
      }
    } catch (error) {
      console.error('Error:', error);
      return { success: false, message: 'Error al asignar reserva' };
    } finally {
      setLoading(false);
    }
  };

  const completeBooking = async (bookingId: string) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (result.success) {
        fetchData();
        return { success: true, message: 'Reserva completada exitosamente' };
      } else {
        return { success: false, message: 'Error al completar reserva: ' + result.message };
      }
    } catch (error) {
      console.error('Error:', error);
      return { success: false, message: 'Error al completar reserva' };
    } finally {
      setLoading(false);
    }
  };

  const rejectBooking = async (bookingId: string, reason: string) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ reason }),
      });

      const result = await response.json();

      if (result.success) {
        fetchData();
        return { success: true, message: 'Reserva rechazada exitosamente' };
      } else {
        return { success: false, message: 'Error al rechazar reserva: ' + result.message };
      }
    } catch (error) {
      console.error('Error:', error);
      return { success: false, message: 'Error al rechazar reserva' };
    } finally {
      setLoading(false);
    }
  };

  const reviveBooking = async (bookingId: string) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings/${bookingId}/revive`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (result.success) {
        fetchData();
        return { success: true, message: 'Reserva reactivada exitosamente' };
      } else {
        return { success: false, message: 'Error al reactivar reserva: ' + result.message };
      }
    } catch (error) {
      console.error('Error:', error);
      return { success: false, message: 'Error al reactivar reserva' };
    } finally {
      setLoading(false);
    }
  };

  const generateVoucher = async (booking: Booking) => {
    setLoading(true);
    try {
      const bookingData = {
        id: booking.id,
        customerName: booking.customerName,
        customerEmail: booking.customerEmail,
        customerPhone: '525512345678', // Mock phone for demo
        tripType: 'ONE_WAY',
        pickupLocation: 'Aeropuerto CDMX',
        dropoffLocation: 'Centro Histórico',
        pickupDate: new Date().toISOString(),
        passengerCount: 2,
        vehicleClass: 'LUXURY',
        totalClient: booking.totalClient,
        status: booking.status,
      };

      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/voucher/generate/${booking.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookingData,
          methods: ['email', 'whatsapp']
        }),
      });

      const result = await response.json();

      if (result.success) {
        return { success: true, message: 'Voucher generado y enviado exitosamente' };
      } else {
        return { success: false, message: 'Error al generar voucher: ' + result.message };
      }
    } catch (error) {
      console.error('Error:', error);
      return { success: false, message: 'Error al generar voucher' };
    } finally {
      setLoading(false);
    }
  };

  // Configuration functions
  const handleConfigureProvider = async (provider: Provider, configForm: any) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/providers/${provider.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(configForm),
      });

      const result = await response.json();

      if (result.success) {
        fetchData();
        return { success: true, message: 'Configuración guardada exitosamente' };
      } else {
        return { success: false, message: 'Error al guardar configuración: ' + result.message };
      }
    } catch (error) {
      return { success: false, message: 'Error al guardar configuración' };
    }
  };

  const handleCleanOperationalData = async (cleanPassword: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/clean-operational-data`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ password: cleanPassword }),
      });

      const result = await response.json();

      if (result.success) {
        fetchData();
        return { success: true, message: result.message };
      } else {
        return { success: false, message: result.message };
      }
    } catch (error) {
      return { success: false, message: 'Error al limpiar datos operativos' };
    }
  };

  const handleResetProviderPassword = async (providerId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/providers/${providerId}/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (result.success) {
        return { success: true, message: result.message };
      } else {
        return { success: false, message: result.message };
      }
    } catch (error) {
      return { success: false, message: 'Error al resetear la contraseña del proveedor' };
    }
  };

  const handleResendProviderCredentials = async (providerId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/providers/${providerId}/resend-credentials`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (result.success) {
        return { success: true, message: result.message };
      } else {
        return { success: false, message: result.message };
      }
    } catch (error) {
      return { success: false, message: 'Error al reenviar las credenciales del proveedor' };
    }
  };

  const handleCreateUser = async (createUserForm: any) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/create-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(createUserForm),
      });

      const result = await response.json();

      if (result.success) {
        return { success: true, message: 'Usuario creado exitosamente' };
      } else {
        return { success: false, message: result.message };
      }
    } catch (error) {
      return { success: false, message: 'Error al crear usuario' };
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, fetchData]);

  return {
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
    handleCreateProvider,
    handleEditProvider,
    handleDeleteProvider,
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
    handleConfigureProvider,
    handleCleanOperationalData,
    handleCreateUser,
    handleResetProviderPassword,
    handleResendProviderCredentials,
  };
}