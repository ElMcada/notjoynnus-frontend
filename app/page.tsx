"use client";
import React, { useState, useEffect } from 'react';

interface Evento {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
}

export default function NotJoynnusApp() {
  const [eventos, setEventos] = useState<Evento[]>([]); 
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(""); 

  const fetchEventos = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://35.198.24.224:3000/eventos', { cache: 'no-store' });
      const data = await response.json();
      setEventos(data);
      setLoading(false);
    } catch (error) {
      console.error("Error conectando con la API:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventos();
  }, []);

  // Lógica de filtrado: busca en nombre y descripción
  const eventosFiltrados = eventos.filter((evento) =>
    evento.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    evento.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {/* Navbar con estilo mejorado */}
      <nav className="bg-blue-700 p-4 text-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <h1 className="text-2xl font-bold tracking-tighter">NotJoynnus</h1>
          
          {/* BARRA DE BÚSQUEDA INTEGRADA */}
          <div className="relative w-full md:w-1/2">
            <input
              type="text"
              placeholder="Buscar conciertos, teatros o artistas..."
              className="w-full px-4 py-2 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <span className="absolute right-3 top-2.5 text-gray-400">🔍</span>
          </div>

          <div className="flex items-center space-x-4">
            <button className="hidden md:block hover:underline">Eventos</button>
            <button className="bg-white text-blue-700 px-6 py-2 rounded-full font-bold hover:bg-blue-50 transition">
              Ingresar
            </button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto py-8 px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Próximos Eventos</h2>
            <p className="text-gray-500">Explora lo mejor del entretenimiento en Lima</p>
          </div>
          <button 
            onClick={fetchEventos} 
            className="flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition font-medium"
          >
            🔄 Sincronizar con GCP
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-700 mb-4"></div>
            <p className="text-blue-800 font-medium animate-pulse">Obteniendo datos de la infraestructura distribuida...</p>
          </div>
        ) : eventosFiltrados.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl shadow-inner">
            <p className="text-4xl mb-4">🏜️</p>
            <p className="text-gray-500 text-xl font-medium">No se encontraron resultados para "{searchTerm}"</p>
            <button onClick={() => setSearchTerm("")} className="mt-4 text-blue-600 hover:underline">Ver todos los eventos</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {eventosFiltrados.map((evento) => (
              <div key={evento.id} className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                <div className="h-48 bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-700 flex items-center justify-center text-white relative">
                  <span className="text-6xl drop-shadow-lg">🎫</span>
                  <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider">
                    GCP Instance
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{evento.nombre}</h3>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed h-12 line-clamp-2 mb-6">
                    {evento.descripcion}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                    <div>
                      <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">Precio desde</p>
                      <p className="text-2xl font-black text-blue-700">S/ {evento.precio || '50.00'}</p>
                    </div>
                    <button 
                      onClick={() => alert(`Reserva exitosa para: ${evento.nombre}`)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-bold shadow-lg shadow-blue-200 transition-all active:scale-95"
                    >
                      Comprar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="bg-gray-900 text-white py-12 mt-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-xl font-bold mb-4">NotJoynnus</h2>
          <p className="text-xs opacity-40 uppercase tracking-widest">
            Sistemas Operativos 2026-01 | Infraestructura Distribuida en Google Cloud Platform
          </p>
        </div>
      </footer>
    </div>
  );
}