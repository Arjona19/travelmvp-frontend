'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function DriversPage() {
  const [selectedDriver, setSelectedDriver] = useState<number | null>(null);

  const drivers = [
    {
      id: 1,
      name: 'Carlos Mendoza',
      experience: '8 años',
      specialty: 'Rutas urbanas',
      funFact: '¡Habla 4 idiomas y conoce todos los atajos de CDMX!',
      rating: 4.9,
      trips: 1250,
      image: '👨‍✈️',
      quote: '"Mi pasión es hacer que cada viaje sea memorable"'
    },
    {
      id: 2,
      name: 'Ana Rodríguez',
      experience: '6 años',
      specialty: 'Traslados aeropuerto',
      funFact: '¡Colecciona mapas antiguos y sabe la historia de cada calle!',
      rating: 4.8,
      trips: 980,
      image: '👩‍✈️',
      quote: '"La puntualidad y la sonrisa son mis mejores aliados"'
    },
    {
      id: 3,
      name: 'Miguel Torres',
      experience: '10 años',
      specialty: 'Eventos especiales',
      funFact: '¡Ha transportado a celebridades y sabe todos los mejores restaurantes!',
      rating: 5.0,
      trips: 2100,
      image: '👨‍🚗',
      quote: '"Cada pasajero es una nueva historia por contar"'
    }
  ];

  const testimonials = [
    {
      name: 'María González',
      text: 'Carlos hizo que mi llegada al aeropuerto fuera perfecta. ¡Incluso me ayudó con las maletas!',
      rating: 5,
      avatar: '👩‍💼'
    },
    {
      name: 'Roberto Silva',
      text: 'Ana conoce CDMX como la palma de su mano. Llegué justo a tiempo a mi reunión importante.',
      rating: 5,
      avatar: '👨‍💼'
    },
    {
      name: 'Carmen López',
      text: 'Miguel hizo que nuestro evento familiar fuera inolvidable. Profesional y amable.',
      rating: 5,
      avatar: '👩‍👧‍👦'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Link href="/" className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">GoTravel</h1>
            </Link>
            <nav className="flex space-x-6">
              <Link href="/" className="text-gray-700 hover:text-blue-600 transition-colors">Inicio</Link>
              <Link href="#drivers" className="text-blue-600 font-medium">Nuestros Choferes</Link>
              <Link href="/admin" className="text-gray-700 hover:text-blue-600 transition-colors">Admin</Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-8">
            <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-blue-100 text-blue-800 mb-4">
              👋 Conoce a tu próximo chofer
            </span>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Personas que hacen
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-gray-600"> viajes inolvidables</span>
            </h1>
            <p className="text-xl text-gray-700 mb-8 max-w-2xl mx-auto">
              Nuestros choferes no solo te llevan a tu destino, sino que hacen que cada kilómetro cuente con su experiencia y calidez humana.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="#drivers"
              className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg"
            >
              Conocer Choferes 🚗
            </Link>
            <Link
              href="/"
              className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg border-2 border-blue-600 hover:bg-gray-50 transition-all"
            >
              Solicitar Traslado 📝
            </Link>
          </div>
        </div>
      </section>

      {/* Drivers Section */}
      <section id="drivers" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Nuestros Expertos al Volante</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Cada uno con años de experiencia y una pasión por hacer que tus viajes sean excepcionales
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {drivers.map((driver) => (
              <div
                key={driver.id}
                className="bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-xl p-8 border border-gray-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer"
                onClick={() => setSelectedDriver(selectedDriver === driver.id ? null : driver.id)}
              >
                <div className="text-center mb-6">
                  <div className="text-6xl mb-4">{driver.image}</div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{driver.name}</h3>
                  <div className="flex items-center justify-center mb-3">
                    <div className="flex text-yellow-400 mr-2">
                      {'★'.repeat(Math.floor(driver.rating))}
                      {driver.rating % 1 !== 0 && '☆'}
                    </div>
                    <span className="text-gray-600 text-sm">({driver.rating})</span>
                  </div>
                  <p className="text-blue-600 font-medium">{driver.experience} de experiencia</p>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Especialidad:</span>
                    <span className="font-medium text-gray-900">{driver.specialty}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Viajes completados:</span>
                    <span className="font-medium text-gray-900">{driver.trips.toLocaleString()}</span>
                  </div>
                </div>

                {selectedDriver === driver.id && (
                  <div className="border-t pt-6 mt-6 animate-fade-in">
                    <blockquote className="text-gray-700 italic mb-4 text-center">
                      "{driver.quote}"
                    </blockquote>
                    <div className="bg-blue-50 rounded-lg p-4">
                      <p className="text-sm text-blue-800">
                        <span className="font-medium">Dato curioso:</span> {driver.funFact}
                      </p>
                    </div>
                  </div>
                )}

                <button
                  className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-all mt-4"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Here you could add logic to book with this specific driver
                  }}
                >
                  Reservar con {driver.name.split(' ')[0]}
                </button>
              </div>
            ))}
          </div>

          {/* Stats Section */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white text-center">
            <h3 className="text-3xl font-bold mb-8">Números que Hablan por Sí Solos</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <div className="text-4xl font-bold mb-2">3</div>
                <div className="text-blue-100">Choferes Expertos</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">4,330+</div>
                <div className="text-blue-100">Viajes Completados</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">4.9★</div>
                <div className="text-blue-100">Calificación Promedio</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-2">100%</div>
                <div className="text-blue-100">Clientes Satisfechos</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Lo que Dicen Nuestros Pasajeros</h2>
            <p className="text-xl text-gray-600">Historias reales de experiencias excepcionales</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="text-3xl mr-3">{testimonial.avatar}</div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <div className="flex text-yellow-400">
                      {'★'.repeat(testimonial.rating)}
                    </div>
                  </div>
                </div>
                <blockquote className="text-gray-700 italic">
                  "{testimonial.text}"
                </blockquote>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            ¿Listo para tu próximo viaje?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Déjate llevar por nuestros expertos y disfruta de un servicio premium
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/"
              className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg"
            >
              Solicitar Traslado Ahora 🚗
            </Link>
            <a
              href="https://wa.me/525512345678?text=Hola,%20quisiera%20información%20sobre%20sus%20servicios"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-green-600 text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-green-700 transition-all transform hover:scale-105 shadow-lg"
            >
              Contactar por WhatsApp 📱
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto text-center">
          <div className="mb-8">
            <h3 className="text-2xl font-bold mb-4">GoTravel</h3>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Conectando personas con destinos, creando experiencias memorables en cada viaje.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-400">
            <Link href="/" className="hover:text-white transition-colors">Inicio</Link>
            <Link href="#drivers" className="hover:text-white transition-colors">Choferes</Link>
            <Link href="/admin" className="hover:text-white transition-colors">Admin</Link>
            <a href="tel:+525512345678" className="hover:text-white transition-colors">+52 55 1234 5678</a>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8">
            <p className="text-gray-500">&copy; 2024 GoTravel. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}