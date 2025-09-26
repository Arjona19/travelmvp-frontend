'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [formData, setFormData] = useState({
    tripType: 'ONE_WAY',
    pickupLocation: '',
    dropoffLocation: '',
    pickupDate: '',
    returnDate: '',
    passengerCount: 1,
    vehicleClass: 'LUXURY',
    selectedProvider: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    specialRequests: '',
  });

  const [providers, setProviders] = useState<any[]>([]);
  const [locations, setLocations] = useState<any>({ airports: [], hotels: [], zones: [] });
  const [quote, setQuote] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [loadingLocations, setLoadingLocations] = useState(true);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // First create the quote
      const quoteResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings/quotes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          basePrice: 1000, // Mock base price
          markup: 500,     // Mock markup
          finalPrice: 1500, // Mock final price
          currency: 'MXN',
        }),
      });

      if (!quoteResponse.ok) {
        throw new Error('Error creating quote');
      }

      const quoteData = await quoteResponse.json();

      if (quoteData.success) {
        setQuote({
          id: quoteData.data.id,
          ...formData,
          basePrice: 1000,
          markup: 500,
          finalPrice: 1500,
          currency: 'MXN',
          createdAt: quoteData.data.createdAt,
        });
      } else {
        throw new Error(quoteData.message);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al solicitar cotización');
    } finally {
      setLoading(false);
    }
  };

  // Fetch providers and locations on component mount
  useEffect(() => {
    const fetchProviders = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/providers/public`);
        const data = await response.json();
        if (data.success) {
          setProviders(data.data);
        }
      } catch (error) {
        console.error('Error fetching providers:', error);
      } finally {
        setLoadingProviders(false);
      }
    };

    const fetchLocations = async () => {
      try {
        const [airportsRes, hotelsRes, zonesRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/airports`),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/hotels`),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/zones`),
        ]);

        const airports = await airportsRes.json();
        const hotels = await hotelsRes.json();
        const zones = await zonesRes.json();

        setLocations({
          airports: airports.success ? airports.data : [],
          hotels: hotels.success ? hotels.data : [],
          zones: zones.success ? zones.data : [],
        });
      } catch (error) {
        console.error('Error fetching locations:', error);
      } finally {
        setLoadingLocations(false);
      }
    };

    fetchProviders();
    fetchLocations();
  }, []);

  const handleReserve = async () => {
    if (!quote || !formData.selectedProvider) return;

    setLoading(true);
    try {
      const bookingData = {
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        specialRequests: formData.specialRequests,
        totalClient: quote.finalPrice,
        costProvider: quote.basePrice,
        profit: quote.markup,
        providerId: formData.selectedProvider, // Include provider ID
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quoteId: quote.id,
          bookingData,
        }),
      });

      const result = await response.json();

      if (result.success) {
        alert('Reserva creada exitosamente. El proveedor ha sido notificado y asignará chofer y vehículo.');
        setQuote(null);
        // Reset form
        setFormData({
          tripType: 'ONE_WAY',
          pickupLocation: '',
          dropoffLocation: '',
          pickupDate: '',
          returnDate: '',
          passengerCount: 1,
          vehicleClass: 'LUXURY',
          selectedProvider: '',
          customerName: '',
          customerEmail: '',
          customerPhone: '',
          specialRequests: '',
        });
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al crear reserva');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-gray-900">GoTravel</h1>
                <p className="text-sm text-gray-500">Premium travel services</p>
              </div>
            </div>
            <nav className="flex space-x-8">
              <a href="/drivers" className="text-gray-700 hover:text-blue-600 transition-colors">Nuestros Choferes</a>
              <a href="#services" className="text-gray-700 hover:text-blue-600 transition-colors">Servicios</a>
              <a href="#about" className="text-gray-700 hover:text-blue-600 transition-colors">Nosotros</a>
              <a href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors">Contacto</a>
              <a href="/admin" className="text-blue-600 hover:text-blue-800 transition-colors font-medium">Admin</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-clean text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Traslados Premium
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Servicio confiable y seguro para todos tus viajes
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm mb-8">
              <div className="bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                🚗 Vehículos de lujo
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                👨‍✈️ Choferes profesionales
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                ⏰ Servicio 24/7
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                🛡️ Seguro incluido
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="#providers"
                className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-50 transition-all transform hover:scale-105 shadow-lg"
              >
                🏢 Conocer Proveedores
              </a>
              <a
                href="#booking"
                className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg"
              >
                🚗 Solicitar Traslado Ahora
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div id="booking" className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Solicitar Traslado</h2>
                <p className="text-gray-600">Completa el formulario para obtener tu cotización personalizada</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Trip Type */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de Viaje</label>
                    <select
                      name="tripType"
                      value={formData.tripType}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    >
                      <option value="ONE_WAY">Solo Ida</option>
                      <option value="ROUND_TRIP">Ida y Vuelta</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Pasajeros</label>
                    <input
                      type="number"
                      name="passengerCount"
                      value={formData.passengerCount}
                      onChange={handleChange}
                      min="1"
                      max="20"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      required
                    />
                  </div>
                </div>

                {/* Locations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Origen</label>
                    <select
                      name="pickupLocation"
                      value={formData.pickupLocation}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      required
                    >
                      <option value="">Seleccionar origen...</option>
                      {locations.airports.map((airport: any) => (
                        <option key={airport.id} value={airport.name}>
                          ✈️ {airport.name} ({airport.code})
                        </option>
                      ))}
                      {locations.hotels.map((hotel: any) => (
                        <option key={hotel.id} value={hotel.name}>
                          🏨 {hotel.name}
                        </option>
                      ))}
                      {locations.zones.map((zone: any) => (
                        <option key={zone.id} value={zone.name}>
                          📍 {zone.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Destino</label>
                    <select
                      name="dropoffLocation"
                      value={formData.dropoffLocation}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      required
                    >
                      <option value="">Seleccionar destino...</option>
                      {locations.airports.map((airport: any) => (
                        <option key={airport.id} value={airport.name}>
                          ✈️ {airport.name} ({airport.code})
                        </option>
                      ))}
                      {locations.hotels.map((hotel: any) => (
                        <option key={hotel.id} value={hotel.name}>
                          🏨 {hotel.name}
                        </option>
                      ))}
                      {locations.zones.map((zone: any) => (
                        <option key={zone.id} value={zone.name}>
                          📍 {zone.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Fecha de Recogida</label>
                    <input
                      type="datetime-local"
                      name="pickupDate"
                      value={formData.pickupDate}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      required
                    />
                  </div>

                  {formData.tripType === 'ROUND_TRIP' && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Fecha de Regreso</label>
                      <input
                        type="datetime-local"
                        name="returnDate"
                        value={formData.returnDate}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        required
                      />
                    </div>
                  )}
                </div>

                {/* Vehicle Class */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Tipo de Vehículo</label>
                  <select
                    name="vehicleClass"
                    value={formData.vehicleClass}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  >
                    <option value="LUXURY">Lujo - Sedan ejecutivo</option>
                    <option value="SUBURBAN">SUV - Hasta 7 pasajeros</option>
                    <option value="TRANSPORTER">Van - Hasta 12 pasajeros</option>
                    <option value="CRAFTER">Minibús - Grupos grandes</option>
                    <option value="AUTOBUS">Autobús - Eventos especiales</option>
                  </select>
                </div>

                {/* Provider Selection */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    🏢 Seleccionar Proveedor
                    <span className="text-red-500 ml-1">*</span>
                  </label>
                  {loadingProviders ? (
                    <div className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500">
                      Cargando proveedores...
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <select
                        name="selectedProvider"
                        value={formData.selectedProvider}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        required
                      >
                        <option value="">Seleccionar proveedor</option>
                        {providers.map((provider) => (
                          <option key={provider.id} value={provider.id}>
                            {provider.name} - {provider.contact}
                          </option>
                        ))}
                      </select>
                      {providers.length > 0 && (
                        <div className="text-xs text-gray-600 bg-blue-50 p-3 rounded-lg">
                          <p className="font-medium mb-2">💡 Información de proveedores:</p>
                          <div className="flex flex-wrap gap-2">
                            {providers.slice(0, 3).map((provider) => (
                              <a
                                key={provider.id}
                                href={`/providers/${provider.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center px-2 py-1 bg-white border border-blue-200 rounded text-xs text-blue-700 hover:bg-blue-100 transition-colors"
                              >
                                {provider.name} →
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    💡 El proveedor seleccionado será notificado inmediatamente para asignar chofer y vehículo.
                  </p>
                </div>

                {/* Personal Information */}
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Información Personal</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre Completo</label>
                      <input
                        type="text"
                        name="customerName"
                        value={formData.customerName}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Teléfono</label>
                      <input
                        type="tel"
                        name="customerPhone"
                        value={formData.customerPhone}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="mt-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Correo Electrónico</label>
                    <input
                      type="email"
                      name="customerEmail"
                      value={formData.customerEmail}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      required
                    />
                  </div>

                  <div className="mt-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Solicitudes Especiales</label>
                    <textarea
                      name="specialRequests"
                      value={formData.specialRequests}
                      onChange={handleChange}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                      placeholder="Silla para bebé, equipaje especial, etc."
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-lg font-semibold"
                >
                  {loading ? '⏳ Procesando...' : '📋 Solicitar Cotización'}
                </button>
              </form>

              {/* Quote Display */}
              {quote && (
                <div className="mt-8 p-6 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl">
                  <div className="flex items-center mb-4">
                    <div className="bg-green-100 rounded-full p-2 mr-3">
                      <span className="text-green-600 text-xl">💰</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Cotización Generada</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                      <p className="text-sm text-gray-600">Precio Base</p>
                      <p className="text-2xl font-bold text-gray-900">${quote.basePrice}</p>
                    </div>
                    <div className="text-center p-4 bg-white rounded-lg border border-gray-200">
                      <p className="text-sm text-gray-600">Servicio</p>
                      <p className="text-2xl font-bold text-blue-600">${quote.markup}</p>
                    </div>
                    <div className="text-center p-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg text-white">
                      <p className="text-sm opacity-90">Total</p>
                      <p className="text-2xl font-bold">${quote.finalPrice}</p>
                    </div>
                  </div>

                  <button
                    onClick={handleReserve}
                    disabled={loading}
                    className="w-full bg-gray-100 text-blue-700 py-3 px-6 rounded-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-semibold border border-blue-200"
                  >
                    {loading ? '⏳ Confirmando Reserva...' : '✅ Confirmar Reserva'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Contact */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Contacto Rápido</h3>
              <div className="space-y-3">
                <a
                  href="https://wa.me/525512345678?text=Hola,%20necesito%20información%20sobre%20traslados"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-all font-medium"
                >
                  <span className="mr-2">📱</span>
                  WhatsApp
                </a>
                <div className="text-center text-sm text-gray-600">
                  <p>📞 +52 55 1234 5678</p>
                  <p>✉️ info@gotravel.com</p>
                </div>
              </div>
            </div>

            {/* Advertising Space */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border-2 border-dashed border-blue-200">
              <div className="text-center">
                <div className="text-4xl mb-2">📢</div>
                <h4 className="font-bold text-gray-900 mb-2">Espacio Publicitario</h4>
                <p className="text-sm text-gray-600">Tu anuncio aquí</p>
              </div>
            </div>

            {/* Providers */}
            <div id="providers" className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4">🏢 Nuestros Proveedores</h3>
              {loadingProviders ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-sm text-gray-500 mt-2">Cargando proveedores...</p>
                </div>
              ) : providers.length > 0 ? (
                <div className="space-y-3">
                  {providers.slice(0, 4).map((provider) => (
                    <a
                      key={provider.id}
                      href={`/providers/${provider.id}`}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors group"
                    >
                      <div className="flex items-center">
                        <span className="text-blue-600 mr-3">🏢</span>
                        <div>
                          <span className="text-sm font-medium text-gray-900 group-hover:text-blue-700">
                            {provider.name}
                          </span>
                          <p className="text-xs text-gray-500">{provider.contact}</p>
                        </div>
                      </div>
                      <span className="text-blue-600 group-hover:text-blue-800">→</span>
                    </a>
                  ))}
                  <div className="text-center pt-2">
                    <a
                      href="/drivers"
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Ver todos los proveedores →
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">
                  No hay proveedores disponibles
                </p>
              )}
            </div>

            {/* Services */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Nuestros Servicios</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <span className="text-blue-600 mr-3">🚗</span>
                  <span className="text-sm">Traslados aeropuerto</span>
                </div>
                <div className="flex items-center">
                  <span className="text-blue-600 mr-3">🏢</span>
                  <span className="text-sm">Servicio ejecutivo</span>
                </div>
                <div className="flex items-center">
                  <span className="text-blue-600 mr-3">🎉</span>
                  <span className="text-sm">Eventos especiales</span>
                </div>
                <div className="flex items-center">
                  <span className="text-blue-600 mr-3">🚌</span>
                  <span className="text-sm">Grupos y convenciones</span>
                </div>
              </div>
            </div>

            {/* Another Ad Space */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-dashed border-purple-200">
              <div className="text-center">
                <div className="text-4xl mb-2">🎯</div>
                <h4 className="font-bold text-gray-900 mb-2">Promoción Especial</h4>
                <p className="text-sm text-gray-600">20% descuento en traslados ida y vuelta</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-bold mb-4">GoTravel</h3>
              <p className="text-gray-400 text-sm">
                Premium travel services con más de 10 años de experiencia.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Servicios</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Aeropuerto</li>
                <li>Ejecutivo</li>
                <li>Eventos</li>
                <li>Grupos</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Empresa</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Nosotros</li>
                <li>Carreras</li>
                <li>Prensa</li>
                <li>Contacto</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Soporte</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Ayuda</li>
                <li>Términos</li>
                <li>Privacidad</li>
                <li>FAQ</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 GoTravel. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
