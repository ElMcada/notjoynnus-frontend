import React, { useState, useEffect } from 'react';

export default function NotJoynnusApp() {
  const [eventos, setEventos] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEventos = async () => {
    try {
      const response = await fetch('http://35.198.24.224/eventos');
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

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <nav className="bg-blue-700 p-4 text-white shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tighter">NotJoynnus</h1>
          <div className="space-x-4">
            <button className="hover:underline">Conciertos</button>
            <button className="hover:underline">Teatro</button>
            <button className="bg-white text-blue-700 px-4 py-1 rounded-full font-semibold">Ingresar</button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto py-8 px-4">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">Próximos Eventos</h2>

        {loading ? (
          <p className="text-center text-gray-600">Cargando eventos desde la nube...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {eventos.map((evento) => (
              <div key={evento.id} className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
                <div className="h-40 bg-gray-300 flex items-center justify-center text-gray-500">
                  [Imagen del Evento]
                </div>
                <div className="p-4">
                  <h3 className="text-xl font-bold text-blue-800">{evento.nombre}</h3>
                  <p className="text-gray-600 text-sm mt-1">{evento.descripcion}</p>
                  <div className="mt-4 flex justify-between items-center">
                    <span className="text-lg font-bold text-green-600">S/ {evento.precio}</span>
                    <button 
                      onClick={() => alert(`Iniciando compra para: ${evento.nombre}`)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                    >
                      Comprar Entrada
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="bg-gray-800 text-white text-center p-6 mt-12">
        <p>&copy; 2026 NotJoynnus - Trabajo Parcial Sistemas Operativos (UPC)</p>
      </footer>
    </div>
  );
}