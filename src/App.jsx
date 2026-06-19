import { useState } from 'react';
import CryptoJS from 'crypto-js';

// ========================================================
// 1. COMPONENTES VISUALES Y UI
// ========================================================
const AvatarPlaceholder = () => (
  <svg className="w-full h-full text-gray-300 p-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const InfoCard = ({ label, value, highlight = false }) => (
  <div className={`p-5 rounded-2xl border border-gray-100 bg-white shadow-[0_2px_10px_-3px_rgba(6,81,237,0.05)] transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] w-full ${highlight ? 'col-span-full md:col-span-2 bg-blue-50/30' : ''}`}>
    <span className="block text-[0.7rem] font-bold tracking-wider text-gray-400 uppercase mb-1">{label}</span>
    <span className={`font-semibold text-base break-words ${highlight ? 'text-blue-700 text-lg' : 'text-gray-800'}`}>
      {value || 'N/A'}
    </span>
  </div>
);

const SectionTitle = ({ title }) => (
  <h3 className="text-sm font-bold tracking-widest text-gray-400 uppercase mt-10 mb-4 px-2 w-full text-left">
    {title}
  </h3>
);

// NUEVO: Componente Footer Oficial
const FooterOficial = () => (
  <footer className="bg-[#0F172A] text-gray-300 py-10 px-6 mt-auto">
    <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
      
      {/* Columna 1: Privacidad y Seguridad */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-white font-bold text-base">
          <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
          Conexión Segura
        </div>
        <p className="text-gray-400 leading-relaxed text-xs sm:text-sm">
          Esta plataforma consulta fuentes públicas oficiales (SRI, Registro Civil). <span className="text-white font-medium">No almacenamos, compartimos ni guardamos</span> los datos consultados en ningún momento.
        </p>
      </div>

      {/* Columna 2: Contacto */}
      <div className="space-y-3 md:text-center border-t md:border-t-0 md:border-l md:border-r border-gray-700/50 pt-6 md:pt-0">
        <h4 className="text-white font-bold text-base">Contacto y Soporte</h4>
        <div className="flex flex-col gap-3 items-start md:items-center text-gray-400 mt-2">
          <a href="mailto:kevinguayllars12@gmail.com" className="hover:text-blue-400 transition-colors flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
            kevinguayllars12@gmail.com
          </a>
          {/* Enlace directo a WhatsApp */}
          <a href="https://wa.me/593994743505" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
            0994743505
          </a>
        </div>
      </div>

      {/* Columna 3: Copyright */}
      <div className="space-y-3 md:text-right flex flex-col justify-center pt-2 md:pt-0">
        <p className="text-gray-500 text-xs sm:text-sm">
          © {new Date().getFullYear()} Desarrollado por <span className="text-gray-300 font-semibold">Kevin Guaylla</span>.<br className="hidden md:block"/> Todos los derechos reservados.
        </p>
      </div>

    </div>
  </footer>
);

// ========================================================
// 2. APLICACIÓN PRINCIPAL
// ========================================================
function App() {
  const [documento, setDocumento] = useState('');
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [fotoError, setFotoError] = useState(false);

  const API_CONFIG = {
    url: "https://erpfaro.com:4983/api/ConsultasSRI",
    usuario: import.meta.env.VITE_ERP_USUARIO,
    token: import.meta.env.VITE_ERP_TOKEN,
    secret: import.meta.env.VITE_ERP_SECRET,
    tokenCedula: import.meta.env.VITE_TOKEN_CEDULA
  };

  const encriptarPayload = (jsonString) => {
    return CryptoJS.AES.encrypt(jsonString, API_CONFIG.secret).toString();
  };

  const manejarBusqueda = async (e) => {
    e.preventDefault();
    
    if (documento.length !== 10 && documento.length !== 13) {
      setError('El documento debe tener 10 o 13 dígitos.');
      setDatos(null);
      return;
    }

    setError('');
    setDatos(null);
    setCargando(true);
    setFotoError(false);

    try {
      if (documento.length === 10) {
        const urlAPI = `https://apicedula.socket-studio.com/consulta-cedula/consulta/${documento}`;
        const respuesta = await fetch(urlAPI, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${API_CONFIG.tokenCedula}`,
            'Content-Type': 'application/json'
          }
        });

        if (!respuesta.ok) throw new Error(`Documento no encontrado`);
        const resultado = await respuesta.json();
        setDatos({ tipo: 'CEDULA', info: resultado });

      } else if (documento.length === 13) {
        const payloadObj = { usuario: API_CONFIG.usuario, token: API_CONFIG.token, ruc: documento };
        const payloadString = JSON.stringify(payloadObj);
        const datosEncriptados = encriptarPayload(payloadString);

        const response = await fetch(API_CONFIG.url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ datos: datosEncriptados })
        });

        if (!response.ok) throw new Error(`Error en el servidor`);
        const data = await response.json();
        const infoRuc = data.datos ? data.datos : data;

        if (!infoRuc || (!infoRuc.Num_ruc && !infoRuc.Razon_social)) {
          throw new Error(data.mensaje || "Estructura de datos inválida.");
        }
        setDatos({ tipo: 'RUC', info: infoRuc });
      }
    } catch (err) {
      setError(err.message || 'Error al consultar el documento.');
    } finally {
      setCargando(false);
    }
  };

  const formatearFecha = (fechaStr) => fechaStr ? fechaStr.split(' ')[0] : 'N/A';
  const formatearTipoEstablecimiento = (tipo) => tipo === 'MAT' ? 'MATRIZ' : tipo === 'OFI' ? 'SUCURSAL' : (tipo || 'LOCAL');

  const procesarFotoBase64 = (fotoRaw) => {
    if (!fotoRaw || fotoRaw.length < 100) return null;
    let limpia = String(fotoRaw).replace(/\\n/g, '').replace(/\\r/g, '').replace(/[\n\r\s]/g, '').trim();
    if (limpia.includes('base64,')) limpia = limpia.split('base64,')[1];
    return `data:image/jpeg;base64,${limpia}`;
  };

  return (
    // Se agregó 'flex flex-col' al contenedor principal para que el footer baje
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] font-sans text-gray-800 selection:bg-blue-200">
      
      {/* ========================================================
          CONTENIDO PRINCIPAL (Se estira para empujar el footer)
          ======================================================== */}
      <main className="flex-grow">
        
        {/* HERO SECTION */}
        <div className="bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] text-white pt-16 pb-24 px-4 shadow-lg rounded-b-[40px]">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
              Validación de Identidad
            </h1>
            <p className="text-blue-200 text-sm sm:text-base mb-10 opacity-90">
              Consultas de Cédula y RUC en tiempo real
            </p>

            <form onSubmit={manejarBusqueda} className="relative flex flex-col sm:flex-row gap-3 max-w-xl mx-auto">
              <input
                type="text"
                placeholder="Ej: 0604857755"
                maxLength="13"
                className="w-full pl-6 pr-4 py-4 bg-white rounded-2xl text-gray-900 font-medium text-lg shadow-xl focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-all border-none"
                value={documento}
                onChange={(e) => setDocumento(e.target.value.replace(/[^0-9]/g, ''))}
              />
              <button
                type="submit"
                disabled={cargando}
                className={`absolute right-2 top-2 bottom-2 px-6 rounded-xl font-bold transition-all items-center justify-center min-w-[120px] hidden sm:flex
                  ${cargando ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg'}`}
              >
                {cargando ? <div className="w-5 h-5 border-3 border-gray-400 border-t-transparent rounded-full animate-spin"></div> : 'Consultar'}
              </button>
              
              <button
                type="submit"
                disabled={cargando}
                className={`sm:hidden w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center shadow-lg
                  ${cargando ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                {cargando ? 'Consultando...' : 'Consultar Documento'}
              </button>
            </form>

            {error && (
              <div className="mt-6 bg-red-500/10 border border-red-500/20 text-red-200 py-3 px-4 rounded-xl text-sm font-medium animate-fade-in backdrop-blur-sm">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* RESULTADOS */}
        <div className="max-w-5xl mx-auto px-4 -mt-10 pb-20 relative z-10">
          {datos && (
            <div className="bg-white/80 backdrop-blur-xl rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.06)] p-6 sm:p-10 animate-fade-in border border-white">
              
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-6 mb-8">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shadow-inner ${datos.tipo === 'CEDULA' ? 'bg-blue-500' : 'bg-emerald-500'}`}>
                    {datos.tipo === 'CEDULA' ? 'CC' : 'RUC'}
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                      {datos.tipo === 'CEDULA' ? 'Registro Civil' : 'Servicio de Rentas Internas'}
                    </h2>
                    <p className="text-sm text-gray-500 font-medium">Información validada</p>
                  </div>
                </div>
                <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase shadow-sm
                  ${datos.tipo === 'CEDULA' ? 'bg-blue-50 text-blue-700' : datos.info.Estado_ContribuyenteRuc === 'ACTIVO' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                  {datos.tipo === 'CEDULA' ? 'CIUDADANO' : datos.info.Estado_ContribuyenteRuc}
                </span>
              </div>

              {datos.tipo === 'CEDULA' && (
                <div className="flex flex-col items-center sm:items-start w-full">
                  <div className="flex flex-col md:flex-row gap-8 w-full items-center md:items-start">
                    <div className="w-48 h-64 bg-gray-50 rounded-3xl overflow-hidden border border-gray-200 shadow-md flex items-center justify-center shrink-0">
                      {datos.info.foto && procesarFotoBase64(datos.info.foto) && !fotoError ? (
                        <img 
                          src={procesarFotoBase64(datos.info.foto)} 
                          alt="Foto ciudadano" 
                          className="w-full h-full object-cover"
                          onError={() => setFotoError(true)}
                        />
                      ) : (
                        <AvatarPlaceholder />
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 w-full">
                      <InfoCard label="Nombres Completos" value={datos.info.nombres} highlight />
                      <InfoCard label="Número de Identificación" value={datos.info.identificacion} />
                      <InfoCard label="Código Dactilar" value={datos.info.codigoDactilar} />
                    </div>
                  </div>

                  <SectionTitle title="Datos Demográficos" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
                    <InfoCard label="Nacimiento" value={datos.info.fechaNacimiento} />
                    <InfoCard label="Estado Civil" value={datos.info.estadoCivil} />
                    <InfoCard label="Nacionalidad" value={datos.info.nacionalidad} />
                    <InfoCard label="Género" value={datos.info.genero} />
                  </div>

                  <SectionTitle title="Información Familiar" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                    <InfoCard label="Nombre de la Madre" value={datos.info.nombreMadre} />
                    <InfoCard label="Nombre del Padre" value={datos.info.nombrePadre} />
                  </div>
                </div>
              )}

              {datos.tipo === 'RUC' && (
                <div className="space-y-6">
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <InfoCard label="Razón Social / Nombre Comercial" value={datos.info.Razon_social || datos.info.Nombre} highlight />
                    <InfoCard label="Número de RUC" value={datos.info.Num_ruc || datos.info.Identificacion} />
                    <InfoCard label="Tipo Contribuyente" value={datos.info.TipoContribuyente} />
                    <InfoCard label="Obligado Llevar Contabilidad" value={datos.info.ObligadoLlevarContabilidad} />
                    <InfoCard label="Agente de Retención" value={datos.info.AgenteRetencion} />
                  </div>

                  <SectionTitle title="Actividad Económica" />
                  <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-gray-100 text-gray-700 leading-relaxed font-medium">
                    {datos.info.ActividadEconomicaPrincipal || 'Actividad no registrada'}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <InfoCard label="Fecha Inicio Actividades" value={formatearFecha(datos.info.FechaInicioActividades)} />
                    <InfoCard label="Última Actualización" value={formatearFecha(datos.info.FechaActualizacion)} />
                  </div>

                  <SectionTitle title="Establecimientos Registrados" />
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {datos.info.ListaArrayEstablecimiento && Array.isArray(datos.info.ListaArrayEstablecimiento) && datos.info.ListaArrayEstablecimiento.length > 0 ? (
                      datos.info.ListaArrayEstablecimiento.map((est, index) => (
                        <div key={index} className="group relative bg-white p-5 sm:p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col gap-3">
                          <div className="flex justify-between items-start gap-2">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 font-bold flex items-center justify-center text-xs">
                                {est.numeroEstablecimiento || '-'}
                              </span>
                              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                {formatearTipoEstablecimiento(est.tipoEstablecimiento)}
                              </span>
                            </div>
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider
                              ${est.estado === 'ABIERTO' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                              {est.estado || '-'}
                            </span>
                          </div>
                          <div className="mt-1">
                            <h4 className="font-bold text-gray-900 text-lg mb-1 leading-tight group-hover:text-blue-600 transition-colors">
                              {est.nombreFantasiaComercial || 'Sin Nombre Comercial'}
                            </h4>
                            <p className="text-sm text-gray-500 leading-relaxed flex items-start gap-1">
                              <svg className="w-4 h-4 mt-0.5 shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                              {est.direccionCompleta || 'Dirección no especificada'}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full p-8 text-center bg-gray-50 rounded-2xl border border-gray-100 border-dashed">
                        <p className="text-gray-500 font-medium">
                          {datos.info.Domicilio || datos.info.Calle 
                            ? `Dirección Principal: ${(datos.info.Domicilio || '')} ${(datos.info.Calle || '')}` 
                            : 'No se encontraron establecimientos'}
                        </p>
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* FOOTER INCLUIDO AQUÍ AL FINAL */}
      <FooterOficial />

    </div>
  );
}

export default App;