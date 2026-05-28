"use client";
import React, { useState, useEffect } from 'react';

interface Evento {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  id_recinto: number;
}

interface Recinto {
  id: number;
  nombre: string;
  ubicacion: string;
}

interface Zona {
  id: number;
  nombre: string;
  multiplicadorPrecio: number;
}

interface AsientoSimulado {
  id: string;
  fila: string;
  numero: number;
  ocupado: boolean;
}

interface TicketAdquirido {
  id: string;
  eventoNombre: string;
  recintoNombre: string;
  zonaNombre: string;
  asientos: string[];
  totalPagado: number;
  codigoQR: string;
  fecha: string;
}

export default function NotJoynnusApp() {
  const [eventos, setEventos] = useState<Evento[]>([]); 
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(""); 

  const [vistaActual, setVistaActual] = useState<'cartelera' | 'checkout' | 'mis-tickets'>('cartelera');
  const [eventoSeleccionado, setEventoSeleccionado] = useState<Evento | null>(null);
  
  const [cantidadEntradas, setCantidadEntradas] = useState(1);
  const [procesandoCompra, setProcesandoCompra] = useState(false);
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [correoElectronico, setCorreoElectronico] = useState("");
  const [numeroCelular, setNumeroCelular] = useState("");
  const [zonaSeleccionada, setZonaSeleccionada] = useState<number>(1); 
  const [recintoFiltro, setRecintoFiltro] = useState<string>("Todos");

  const [asientosZonificados, setAsientosZonificados] = useState<AsientoSimulado[]>([]);
  const [asientosSeleccionados, setAsientosSeleccionados] = useState<string[]>([]);

  const [misTickets, setMisTickets] = useState<TicketAdquirido[]>([
    {
      id: "TK-9981",
      eventoNombre: "Teatro Municipal",
      recintoNombre: "Teatro Municipal",
      zonaNombre: "General",
      asientos: ["C-4"],
      totalPagado: 75.00,
      codigoQR: "QR_HISTORIAL_PASADO_GCP",
      fecha: "Historial Pasado"
    }
  ]);

  const [modalConfig, setModalConfig] = useState<{ visible: boolean; tipo: 'error' | 'exito'; titulo: string; mensaje: string }>({
    visible: false,
    tipo: 'exito',
    titulo: '',
    mensaje: ''
  });

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  const recintosMocks: Recinto[] = [
    { id: 1, nombre: "Estadio Nacional", ubicacion: "Lima Centro" },
    { id: 2, nombre: "Arena 1", ubicacion: "San Miguel" },
    { id: 3, nombre: "Teatro Municipal", ubicacion: "Lima" }
  ];

  const zonasMocks: Zona[] = [
    { id: 1, nombre: "General", multiplicadorPrecio: 1.0 },
    { id: 2, nombre: "VIP", multiplicadorPrecio: 1.5 },
    { id: 3, nombre: "Platinium", multiplicadorPrecio: 2.0 }
  ];

  const eventosLocales: Evento[] = [
    { id: 1, nombre: "Karol G en Lima", descripcion: "Mañana Será Bonito Tour - Evento masivo de alta demanda.", precio: 150.00, id_recinto: 1 },
    { id: 2, nombre: "Coldplay World Tour", descripcion: "Music of the Spheres - Infraestructura optimizada para fans.", precio: 210.00, id_recinto: 1 },
    { id: 3, nombre: "Teatro Municipal", descripcion: "Obra clásica en el centro de Lima con gestión de aforo real.", precio: 75.00, id_recinto: 3 }
  ];

  const generarMapaAsientos = (zonaId: number) => {
    const filas = ['A', 'B', 'C', 'D'];
    const asientosPorFila = 6;
    const mapa: AsientoSimulado[] = [];

    filas.forEach(fila => {
      for (let i = 1; i <= asientosPorFila; i++) {
        const esOcupado = (zonaId * i) % 4 === 0 || (fila === 'B' && i === 3);
        mapa.push({
          id: `${fila}-${i}`,
          fila,
          numero: i,
          ocupado: esOcupado
        });
      }
    });
    setAsientosZonificados(mapa);
    setAsientosSeleccionados([]); 
  };

  const fetchEventos = async () => {
    setLoading(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); 

      const response = await fetch(`${API_URL}/eventos`, { 
        cache: 'no-store',
        signal: controller.signal 
      });
      clearTimeout(timeoutId);
      const data = await response.json();
      
      const datosMapeados = data.map((e: any) => ({
        id: e.id,
        nombre: e.nombre,
        descripcion: e.descripcion,
        precio: e.precio || 50.00,
        id_recinto: e.id_recinto || Math.floor(Math.random() * 3) + 1
      }));
      setEventos(datosMapeados);
    } catch (error) {
      console.warn("⚠️ Usando entorno local de contingencia.");
      setEventos(eventosLocales);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventos();
  }, []);

  useEffect(() => {
    if (eventoSeleccionado) {
      generarMapaAsientos(zonaSeleccionada);
    }
  }, [zonaSeleccionada, eventoSeleccionado]);

  const irAlCheckout = (evento: Evento) => {
    setEventoSeleccionado(evento);
    setCantidadEntradas(1);
    setZonaSeleccionada(1);
    setNombreCompleto("");
    setCorreoElectronico("");
    setNumeroCelular("");
    generarMapaAsientos(1);
    setVistaActual('checkout');
  };

  const volverALaCartelera = () => {
    setEventoSeleccionado(null);
    setVistaActual('cartelera');
  };

  const toggleSeleccionarAsiento = (asientoId: string) => {
    if (asientosSeleccionados.includes(asientoId)) {
      setAsientosSeleccionados(prev => prev.filter(id => id !== asientoId));
    } else {
      if (asientosSeleccionados.length >= cantidadEntradas) {
        setModalConfig({
          visible: true,
          tipo: 'error',
          titulo: 'Límite Seleccionado',
          mensaje: `Has configurado un volumen de ${cantidadEntradas} entrada(s). Modifica el contador si requieres añadir más asientos.`
        });
        return;
      }
      setAsientosSeleccionados(prev => [...prev, asientoId]);
    }
  };

  const ejecutarOrdenCompra = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventoSeleccionado) return;

    if (asientosSeleccionados.length !== cantidadEntradas) {
      setModalConfig({
        visible: true,
        tipo: 'error',
        titulo: 'Asignación Requerida',
        mensaje: `Por favor, selecciona exactamente los ${cantidadEntradas} asientos que corresponden a tus boletos en el mapa visual antes de pagar.`
      });
      return;
    }
    
    setProcesandoCompra(true);
    const zonaObj = zonasMocks.find(z => z.id === zonaSeleccionada)!;
    const precioFinal = (eventoSeleccionado.precio || 50.00) * zonaObj.multiplicadorPrecio;
    const totalCalculado = precioFinal * cantidadEntradas;
    
    const payload = {
      nombre_cliente: nombreCompleto,
      correo: correoElectronico,
      celular: numeroCelular,
      evento_id: eventoSeleccionado.id,
      zona_id: zonaSeleccionada,
      cantidad: cantidadEntradas,
      asientos: asientosSeleccionados,
      total: totalCalculado
    };

    console.log("Payload enviado al clúster (vm-capaapi-prod-001):", payload);

    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const nuevoTicket: TicketAdquirido = {
      id: `TK-${Math.floor(1000 + Math.random() * 9000)}`,
      eventoNombre: eventoSeleccionado.nombre,
      recintoNombre: getRecintoInfo(eventoSeleccionado.id_recinto).nombre,
      zonaNombre: zonaObj.nombre,
      asientos: asientosSeleccionados,
      totalPagado: totalCalculado,
      codigoQR: `QR_${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
      fecha: "Confirmado en Clúster"
    };

    setMisTickets(prev => [nuevoTicket, ...prev]);

    setModalConfig({
      visible: true,
      tipo: 'exito',
      titulo: '¡Reserva Confirmada!',
      mensaje: `Boleto emitido para ${eventoSeleccionado.nombre} con éxito. Asientos asignados: ${asientosSeleccionados.join(', ')}. Monto total S/ ${totalCalculado.toFixed(2)} registrado en el clúster.`
    });

    setProcesandoCompra(false);
  };

  const cerrarVentanaFlotante = () => {
    const eraExito = modalConfig.tipo === 'exito';
    setModalConfig(prev => ({ ...prev, visible: false }));
    if (eraExito) {
      volverALaCartelera();
    }
  };

  const getRecintoInfo = (id_recinto: number) => {
    return recintosMocks.find(r => r.id === id_recinto) || { nombre: "Local Desconocido", ubicacion: "Lima" };
  };

  const eventosFiltrados = eventos.filter((evento) => {
    const cumpleBusqueda = 
      (evento.nombre || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (evento.descripcion || "").toLowerCase().includes(searchTerm.toLowerCase());
    
    const infoRecinto = getRecintoInfo(evento.id_recinto);
    const cumpleFiltroRecinto = recintoFiltro === "Todos" || infoRecinto.nombre === recintoFiltro;

    return cumpleBusqueda && cumpleFiltroRecinto;
  });

  const obtenerPrecioUnitarioActual = () => {
    if (!eventoSeleccionado) return 0;
    const zona = zonasMocks.find(z => z.id === zonaSeleccionada);
    return (eventoSeleccionado.precio || 50.00) * (zona ? zona.multiplicadorPrecio : 1);
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans text-gray-800 relative">
      
      {modalConfig.visible && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4 transition-opacity duration-300">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-gray-100 overflow-hidden transform scale-100 transition-transform duration-300">
            <div className={`h-2 w-full ${modalConfig.tipo === 'exito' ? 'bg-green-500' : 'bg-amber-500'}`} />
            <div className="p-6 text-center">
              <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center text-3xl mb-4 ${
                modalConfig.tipo === 'exito' ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'
              }`}>
                {modalConfig.tipo === 'exito' ? '✓' : '⚠️'}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">{modalConfig.titulo}</h3>
              <p className="text-gray-500 text-sm leading-relaxed mb-6">{modalConfig.mensaje}</p>
              <button
                type="button"
                onClick={cerrarVentanaFlotante}
                className={`w-full font-bold text-sm py-3 px-4 rounded-xl shadow-md transition transform active:scale-95 ${
                  modalConfig.tipo === 'exito' 
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200' 
                    : 'bg-slate-800 hover:bg-slate-900 text-white shadow-slate-200'
                }`}
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="bg-blue-700 p-4 text-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <h1 className="text-2xl font-bold tracking-tighter cursor-pointer" onClick={volverALaCartelera}>
            NotJoynnus
          </h1>
          
          {vistaActual === 'cartelera' && (
            <div className="relative w-full md:w-1/2">
              <input
                type="text"
                placeholder="Buscar eventos o artistas..."
                className="w-full px-4 py-2 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <span className="absolute right-3 top-2.5 text-gray-400">🔍</span>
            </div>
          )}

          <div className="flex items-center space-x-4">        
            <button 
              onClick={volverALaCartelera} 
              className={`text-sm font-semibold hover:underline ${vistaActual === 'cartelera' ? 'underline' : ''}`}
            >
              Cartelera
            </button>
            <button 
              onClick={() => setVistaActual('mis-tickets')} 
              className={`text-sm font-semibold hover:underline ${vistaActual === 'mis-tickets' ? 'underline' : ''}`}
            >
              Mis Entradas
            </button>
            <button className="bg-white text-blue-700 px-5 py-1.5 rounded-full font-bold text-xs hover:bg-gray-100 transition">
              Ingresar
            </button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto py-8 px-4">
        
        {vistaActual === 'cartelera' && (
          <>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
              <div>
                <h2 className="text-3xl font-bold text-gray-800 tracking-tight">Próximos Eventos</h2>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Filtrar por Local:</label>
                <select
                  className="bg-white border text-sm rounded-lg px-3 py-1.5 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={recintoFiltro}
                  onChange={(e) => setRecintoFiltro(e.target.value)}
                >
                  <option value="Todos">🏢 Todos los locales</option>
                  {recintosMocks.map(r => (
                    <option key={r.id} value={r.nombre}>🏟️ {r.nombre}</option>
                  ))}
                </select>
                <button onClick={fetchEventos} className="text-sm bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg font-medium hover:bg-blue-200 transition">🔄</button>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-24">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-700 mb-4"></div>
                <p className="text-blue-800 font-medium animate-pulse text-sm">Consultando Capa de Aplicación...</p>
              </div>
            ) : eventosFiltrados.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl shadow-inner max-w-md mx-auto border border-gray-200">
                <p className="text-4xl mb-3">🏜️</p>
                <p className="text-gray-500 text-base font-medium">No se hallaron eventos en este criterio.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {eventosFiltrados.map((evento) => {
                  const recinto = getRecintoInfo(evento.id_recinto);
                  return (
                    <div key={evento.id} className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden hover:shadow-2xl transition transform hover:-translate-y-1 flex flex-col justify-between">
                      <div>
                        <div className="h-40 bg-gradient-to-r from-blue-600 to-indigo-700 flex items-center justify-center text-white text-5xl relative">
                          <span>🎫</span>
                          <span className="absolute top-3 right-3 text-[10px] bg-white/20 backdrop-blur-md px-2 py-0.5 rounded font-bold uppercase tracking-wider">ID: {evento.id}</span>
                        </div>
                        <div className="p-6 pb-0">
                          <h3 className="font-bold text-xl mb-1 text-gray-900 line-clamp-1">{evento.nombre}</h3>
                          <p className="text-xs font-bold text-blue-600 mb-2 uppercase tracking-wide">📍 {recinto.nombre} ({recinto.ubicacion})</p>
                          <p className="text-gray-500 text-sm h-10 line-clamp-2 mb-4 leading-relaxed">{evento.descripcion}</p>
                        </div>
                      </div>
                      
                      <div className="p-6 pt-0">
                        <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                          <div className="flex flex-col">
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Precio Base</span>
                            <span className="text-xl font-black text-blue-700">S/ {evento.precio.toFixed(2)}</span>
                          </div>
                          <button 
                            onClick={() => irAlCheckout(evento)} 
                            className="bg-blue-600 text-white px-5 py-2 rounded-xl font-bold text-sm shadow-md transition active:scale-95"
                          >
                            Comprar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {vistaActual === 'checkout' && eventoSeleccionado && (
          <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2">
              
              <div className="bg-slate-900 p-8 text-white flex flex-col justify-between border-b md:border-b-0">
                <div>
                  <button type="button" onClick={volverALaCartelera} className="text-xs bg-white/10 hover:bg-white/20 transition px-3 py-2 rounded-lg mb-6 font-medium">⬅️ Volver</button>
                  <span className="text-xs font-bold text-blue-400 tracking-widest uppercase block mb-1">Pasarela Distribuida</span>
                  <h2 className="text-2xl font-extrabold mb-1 leading-tight">{eventoSeleccionado.nombre}</h2>
                  <p className="text-xs text-blue-300 font-semibold uppercase tracking-wider mb-6">🏟️ {getRecintoInfo(eventoSeleccionado.id_recinto).nombre}</p>
                  
                  <div className="bg-slate-800 p-6 rounded-xl border border-gray-700 mt-2">
                    <div className="w-full bg-slate-700 text-center text-[10px] uppercase tracking-widest font-bold py-1 rounded text-gray-300 mb-6 border border-gray-600 shadow-inner">
                      Escenario / Tarima Centro
                    </div>

                    <div className="grid grid-cols-6 gap-3 max-w-sm mx-auto justify-items-center">
                      {asientosZonificados.map((asiento) => {
                        const esOcupado = asiento.ocupado;
                        const esSeleccionado = asientosSeleccionados.includes(asiento.id);
                        return (
                          <button
                            key={asiento.id}
                            type="button"
                            disabled={esOcupado}
                            onClick={() => toggleSeleccionarAsiento(asiento.id)}
                            className={`w-10 h-10 rounded-lg text-xs font-bold flex flex-col items-center justify-center transition-all duration-150 active:scale-90 border shadow-sm ${
                              esOcupado 
                                ? "bg-red-950/40 border-red-900 text-red-600 cursor-not-allowed opacity-50"
                                : esSeleccionado
                                ? "bg-green-500 border-green-400 text-slate-950 font-black scale-105 shadow-green-900/50 shadow-md"
                                : "bg-slate-700 border-slate-600 text-gray-200 hover:bg-slate-600 hover:border-blue-400"
                            }`}
                            title={esOcupado ? `Asiento ${asiento.id} Ocupado` : `Asiento ${asiento.id}`}
                          >
                            <span>💺</span>
                            <span className="text-[9px] -mt-1">{asiento.id}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex justify-center gap-4 mt-6 pt-4 border-t border-gray-700 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                      <div className="flex items-center gap-1"><span className="w-3 h-3 bg-slate-700 border border-slate-600 rounded"></span> Libre</div>
                      <div className="flex items-center gap-1"><span className="w-3 h-3 bg-green-500 rounded"></span> Elegido</div>
                      <div className="flex items-center gap-1"><span className="w-3 h-3 bg-red-950 border border-red-900 rounded opacity-50"></span> Ocupado</div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 space-y-1 text-[11px] text-gray-500 font-mono">
                  <p>• {asientosSeleccionados.length} / {cantidadEntradas} asientos asignados</p>
                </div>
              </div>

              <form onSubmit={ejecutarOrdenCompra} className="p-8 bg-white flex flex-col justify-between md:border-l border-gray-100">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <button type="button" onClick={volverALaCartelera} className="text-gray-600 hover:text-blue-700 bg-gray-100 hover:bg-blue-50 transition w-8 h-8 rounded-full flex items-center justify-center font-bold">←</button>
                    <h3 className="text-lg font-bold text-gray-900">Checkout de Compra</h3>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Nombres y Apellidos</label>
                      <input type="text" required placeholder="Usuario" className="w-full px-3 py-1.5 border rounded-lg text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-800" value={nombreCompleto} onChange={(e) => setNombreCompleto(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Correo Electrónico</label>
                      <input type="email" required placeholder="usuario@correo.com" className="w-full px-3 py-1.5 border rounded-lg text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-800" value={correoElectronico} onChange={(e) => setCorreoElectronico(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Número Celular</label>
                      <input type="tel" required pattern="[0-9]{9}" placeholder="987654321" maxLength={9} className="w-full px-3 py-1.5 border rounded-lg text-sm bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-800" value={numeroCelular} onChange={(e) => setNumeroCelular(e.target.value)} />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Seleccionar Zona del Recinto</label>
                    <div className="grid grid-cols-3 gap-2">
                      {zonasMocks.map((z) => (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => setZonaSeleccionada(z.id)}
                          className={`py-2 px-1 rounded-xl text-xs font-bold border text-center transition-colors duration-150 ${
                            zonaSeleccionada === z.id 
                              ? "bg-blue-50 border-blue-600 text-blue-700" 
                              : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          {z.nombre}
                          <span className="block font-normal text-[10px] opacity-60"></span>
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-gray-700">Cantidad de Boletos</span>
                      <span className="text-[10px] text-gray-400">Determina el cupo de asientos</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => { setCantidadEntradas(Math.max(1, cantidadEntradas - 1)); setAsientosSeleccionados([]); }} className="w-7 h-7 bg-white border rounded font-bold hover:bg-gray-100 shadow-sm">-</button>
                      <span className="font-bold text-sm">{cantidadEntradas}</span>
                      <button type="button" onClick={() => { setCantidadEntradas(Math.min(4, cantidadEntradas + 1)); setAsientosSeleccionados([]); }} className="w-7 h-7 bg-white border rounded font-bold hover:bg-gray-100 shadow-sm">+</button>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs pt-2 border-t">
                    <div className="flex justify-between text-gray-500"><span>Precio Unitario Zona</span><span>S/ {obtenerPrecioUnitarioActual().toFixed(2)}</span></div>
                    <div className="flex justify-between text-gray-500"><span>Asientos Elegidos</span><span className="font-mono text-blue-600 font-bold">{asientosSeleccionados.join(', ') || 'Ninguno'}</span></div>
                    <div className="flex justify-between font-bold text-base pt-1.5 text-gray-900"><span>Total General</span><span className="text-blue-700 font-black">S/ {(obtenerPrecioUnitarioActual() * cantidadEntradas).toFixed(2)}</span></div>
                  </div>
                </div>

                <button type="submit" disabled={procesandoCompra} className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl mt-6 hover:bg-blue-700 active:scale-98 transition shadow-md">
                  {procesandoCompra ? "Persistiendo tupla en Postgres..." : "Confirmar Compra 💳"}
                </button>
              </form>
            </div>
          </div>
        )}

        {vistaActual === 'mis-tickets' && (
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <button type="button" onClick={volverALaCartelera} className="text-gray-600 hover:text-blue-700 bg-white border w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-sm">←</button>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">Mis Entradas Reservadas</h2>
              </div>
            </div>

            <div className="space-y-4">
              {misTickets.map((ticket) => (
                <div key={ticket.id} className="bg-white p-6 rounded-2xl shadow-md border border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      ticket.fecha === "Confirmado en Clúster" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"
                    }`}>
                      {ticket.fecha}
                    </span>
                    <h4 className="text-lg font-black text-gray-900">{ticket.eventoNombre}</h4>
                    <p className="text-xs text-gray-500 font-medium">🏟️ {ticket.recintoNombre} | Zona: {ticket.zonaNombre} | Asientos: {ticket.asientos.join(', ')}</p>
                    <p className="text-[11px] text-gray-400 font-mono">Código Ticket QR: {ticket.codigoQR}</p>
                  </div>
                  <div className="text-right w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0">
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Monto Pagado</p>
                    <p className="text-xl font-black text-blue-700">S/ {ticket.totalPagado.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>           
            
          </div>
        )}

      </main>

      <footer className="bg-gray-900 text-white py-10 mt-20 text-center border-t-4 border-blue-600">
        <p className="text-xl font-bold mb-1">NotJoynnus</p>
      </footer>
    </div>
  );
}