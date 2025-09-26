'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

export default function ProviderPage() {
  const params = useParams();
  const providerId = params.providerId as string;
  const [provider, setProvider] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProvider = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/providers/${providerId}`);
        const data = await response.json();
        if (data.success) {
          setProvider(data.data);
        }
      } catch (error) {
        console.error('Error fetching provider:', error);
      } finally {
        setLoading(false);
      }
    };

    if (providerId) {
      fetchProvider();
    }
  }, [providerId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando información del proveedor...</p>
        </div>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Proveedor no encontrado</h1>
          <p className="text-gray-600">El proveedor que buscas no existe o no está disponible.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-gray-900">{provider.name}</h1>
                <p className="text-sm text-gray-500">Servicio premium de traslados</p>
              </div>
            </div>
            <nav className="flex space-x-8">
              <a href="#services" className="text-gray-700 hover:text-blue-600 transition-colors">Servicios</a>
              <a href="#about" className="text-gray-700 hover:text-blue-600 transition-colors">Nosotros</a>
              <a href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors">Contacto</a>
              <a href="/" className="text-blue-600 hover:text-blue-800 transition-colors font-medium">← Volver</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Traslados Premium con {provider.name}
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Servicio confiable y seguro para todos tus viajes
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm mb-8">
              <div className="bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                🚗 Flota propia y moderna
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                👨‍✈️ Choferes certificados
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
                href="#booking"
                className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-50 transition-all transform hover:scale-105 shadow-lg"
              >
                🚗 Solicitar Traslado Ahora
              </a>
              <a
                href={`https://wa.me/${provider.phone?.replace(/\D/g, '')}?text=Hola,%20soy%20${provider.name}%20y%20necesito%20información%20sobre%20traslados`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-green-700 transition-all transform hover:scale-105 shadow-lg"
              >
                📱 Contactar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Provider Info Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">¿Por qué elegir {provider.name}?</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Con más de 10 años de experiencia, ofrecemos el mejor servicio de traslados en la ciudad.
              Nuestra flota moderna y choferes profesionales garantizan tu seguridad y comodidad.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-gray-50 rounded-lg">
              <div className="text-4xl mb-4">🚗</div>
              <h3 className="text-xl font-semibold mb-2">Flota Moderna</h3>
              <p className="text-gray-600">Vehículos de última generación con todas las comodidades</p>
            </div>
            <div className="text-center p-6 bg-gray-50 rounded-lg">
              <div className="text-4xl mb-4">👨‍✈️</div>
              <h3 className="text-xl font-semibold mb-2">Choferes Certificados</h3>
              <p className="text-gray-600">Personal capacitado y con amplia experiencia en el sector</p>
            </div>
            <div className="text-center p-6 bg-gray-50 rounded-lg">
              <div className="text-4xl mb-4">⭐</div>
              <h3 className="text-xl font-semibold mb-2">Servicio Premium</h3>
              <p className="text-gray-600">Atención personalizada y seguimiento en tiempo real</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-8">Contacto Directo</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-4xl mb-4">📞</div>
                <h3 className="text-xl font-semibold mb-2">Teléfono</h3>
                <p className="text-gray-300">{provider.phone || '+52 55 1234 5678'}</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-4">✉️</div>
                <h3 className="text-xl font-semibold mb-2">Email</h3>
                <p className="text-gray-300">{provider.email || 'info@transportespro.com'}</p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-4">📱</div>
                <h3 className="text-xl font-semibold mb-2">WhatsApp</h3>
                <a
                  href={`https://wa.me/${provider.phone?.replace(/\D/g, '')}?text=Hola,%20necesito%20información%20sobre%20traslados`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Contactar Ahora
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h3 className="text-lg font-bold mb-2">{provider.name}</h3>
            <p className="text-gray-400 text-sm mb-4">
              Servicio premium de traslados • Contacto: {provider.contact}
            </p>
            <p className="text-gray-400 text-sm">
              &copy; 2024 {provider.name}. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}