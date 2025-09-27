'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PackageSearch, UploadCloud, Search as SearchIcon, AlertTriangle, ShieldAlert, Loader2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Edit3, Trash2 } from 'lucide-react';

import { getUserDetails } from '@/services/users'; // Ajusta la ruta si es necesario
import { Warehouse, WarehouseStatus } from '@/types/warehouses.types'; // Ajusta la ruta si es necesario
import { warehouseServices } from '@/services/warehouses';



interface UserData {
  id?: string;
  fullName: string;
  role: 'admin' | 'manager' | 'dispatcher' | 'deliver' | string;
}

// Helper function to generate pagination numbers (sin cambios)
const getPaginationItems = (currentPage: number, totalPages: number, pageSiblings = 1): (number | '...')[] => {
  const totalNumbers = pageSiblings * 2 + 3;
  const totalBlocks = totalNumbers + 2;

  if (totalPages <= totalBlocks) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSiblingIndex = Math.max(currentPage - pageSiblings, 1);
  const rightSiblingIndex = Math.min(currentPage + pageSiblings, totalPages);

  const shouldShowLeftDots = leftSiblingIndex > 2;
  const shouldShowRightDots = rightSiblingIndex < totalPages - 1;

  const firstPageIndex = 1;
  const lastPageIndex = totalPages;

  if (!shouldShowLeftDots && shouldShowRightDots) {
    const leftItemCount = 3 + 2 * pageSiblings;
    const leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
    return [...leftRange, '...', lastPageIndex];
  }

  if (shouldShowLeftDots && !shouldShowRightDots) {
    const rightItemCount = 3 + 2 * pageSiblings;
    const rightRange = Array.from({ length: rightItemCount }, (_, i) => totalPages - rightItemCount + 1 + i);
    return [firstPageIndex, '...', ...rightRange];
  }

  if (shouldShowLeftDots && shouldShowRightDots) {
    const middleRange = Array.from({ length: rightSiblingIndex - leftSiblingIndex + 1 }, (_, i) => leftSiblingIndex + i);
    return [firstPageIndex, '...', ...middleRange, '...', lastPageIndex];
  }
  return Array.from({ length: totalPages }, (_, i) => i + 1);
};


const WarehousesPageContent = () => {
  const [selectedCsvFile, setSelectedCsvFile] = useState<File | null>(null);
  const [uploadingCsv, setUploadingCsv] = useState(false);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loadingWarehouses, setLoadingWarehouses] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const warehousesPerPage = 10;

  // Obtener detalles del usuario y su rol
  const userEmail = typeof window !== 'undefined' ? localStorage.getItem('userEmail') : null;
  const {
    data: userData,
    isLoading: isLoadingUser,
    isError: isErrorUser,
    error: userErrorObject
  } = useQuery<UserData, Error>({
    queryKey: ['userDetails', userEmail],
    queryFn: () => {
      if (!userEmail) throw new Error("User session not found. Please log in.");
      return getUserDetails(userEmail);
    },
    enabled: !!userEmail,
    retry: 1,
  });

  const userRole = userData?.role;

  // Función para recargar almacenes
  const fetchWarehouses = async () => {
    setLoadingWarehouses(true);
    try {
      const data = await warehouseServices.findAll();
      setWarehouses(data);
    } catch (error) {
      console.error('Error cargando almacenes:', error);
      // Aquí podrías mostrar un toast/alerta al usuario
    } finally {
      setLoadingWarehouses(false);
    }
  };

  useEffect(() => {
    // Solo cargar almacenes si el rol del usuario es admin
    if (userRole === 'admin') {
      void fetchWarehouses();
    } else if (!isLoadingUser && userEmail && userData && userRole !== 'admin') {
      // Si el usuario está cargado pero no es admin, no cargar almacenes y dejar que el control de acceso maneje la UI
      setLoadingWarehouses(false);
    }
  }, [userRole, isLoadingUser, userEmail, userData]);

  useEffect(() => {
    setCurrentPage(1); // Resetear a la primera página cuando cambia el término de búsqueda
  }, [searchTerm]);

  const handleCsvFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.type === "text/csv") {
        setSelectedCsvFile(file);
      } else {
        alert("Por favor, selecciona un archivo con formato CSV.");
        setSelectedCsvFile(null);
        e.target.value = ""; // Limpiar el input
      }
    } else {
      setSelectedCsvFile(null);
    }
  };

  const handleCsvFileUpload = async () => {
    if (!selectedCsvFile) {
      alert('Por favor, seleccione un archivo CSV para cargar.');
      return;
    }
    setUploadingCsv(true);
    try {
      const response = await warehouseServices.importCsv(selectedCsvFile);
      alert('¡Archivo CSV de almacenes importado exitosamente!');
      console.log('Respuesta de importación de almacenes:', response);
      await fetchWarehouses(); // Recargar la lista de almacenes
      // Opcional: invalidar query si usas React Query para `fetchWarehouses`
      // await tanstackQueryClient.invalidateQueries({ queryKey: ['warehouses'] });
  } catch (error: unknown) {
    console.error('Error al cargar el archivo CSV de almacenes:', error);
    if (error instanceof Error) {
      alert(`Error al cargar el archivo CSV: ${error.message}`);
    } else {
      alert('Error al cargar el archivo CSV: Error desconocido');
    }
  }
  };

  // Estados de carga y error del usuario
  if (isLoadingUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen dt-bg-background dt-text-title p-4">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
        <p className="mt-4 text-lg">Cargando datos de usuario...</p>
      </div>
    );
  }

  if (isErrorUser || !userData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen dt-bg-background dt-text-title p-4 text-center">
        <AlertTriangle className="h-12 w-12 text-red-500" />
        <p className="mt-4 text-lg text-red-600 dark:text-red-400">
          Error al cargar los datos del usuario.
        </p>
        <p className="text-sm dt-text-low-opacity mt-2">
          {userErrorObject?.message || "No se pudo verificar la sesión."}
        </p>
        <Link href="/auth/login" className="mt-6 px-4 py-2 dt-bg-primary text-white rounded hover:brightness-90 transition">
          Ir a Inicio de Sesión
        </Link>
      </div>
    );
  }

  // Control de acceso: Solo para administradores
  if (userRole !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen dt-bg-background dt-text-title p-4 text-center">
        <ShieldAlert className="h-12 w-12 text-orange-500" />
        <p className="mt-4 text-lg text-orange-600 dark:text-orange-400">Acceso Denegado</p>
        <p className="text-sm dt-text-low-opacity mt-2">
          No tienes permiso para acceder a esta página. Solo los administradores pueden gestionar almacenes.
        </p>
        <Link href="/dashboard" className="mt-6 px-4 py-2 dt-bg-primary text-white rounded hover:brightness-90 transition">
          Volver al Dashboard
        </Link>
      </div>
    );
  }

  // Filtrado y paginación de almacenes
  const filteredWarehouses = warehouses.filter(warehouse =>
    warehouse.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    warehouse.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredWarehouses.length / warehousesPerPage);
  const indexOfLastWarehouse = currentPage * warehousesPerPage;
  const indexOfFirstWarehouse = indexOfLastWarehouse - warehousesPerPage;
  const currentWarehouses = filteredWarehouses.slice(indexOfFirstWarehouse, indexOfLastWarehouse);
  const paginationItems = getPaginationItems(currentPage, totalPages);

  // Funciones placeholder para acciones (a implementar)
  const handleEditWarehouse = (id: string) => {
    alert(`Editar almacén con ID: ${id} (funcionalidad no implementada)`);
  };
  const handleDeleteWarehouse = (id: string) => {
    if (confirm(`¿Estás seguro de que quieres eliminar el almacén con ID: ${id}? (funcionalidad no implementada)`)) {
      alert(`Eliminar almacén con ID: ${id} (funcionalidad no implementada)`);
      // Aquí llamarías a `warehouseServices.remove(id)` y luego `fetchWarehouses()`
    }
  };


  return (
    <div className='container mx-auto p-4 sm:p-6 dt-text-title dt-bg-background min-h-screen'>
      <h2 className='text-2xl sm:text-4xl font-bold mb-6 sm:mb-8 text-center'>
        Gestión de Almacenes
      </h2>

      {/* Sección de Admin: Carga de CSV y Búsqueda */}
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 p-4 dt-bg-background-inner rounded-lg shadow'>
        {/* Carga de CSV */}
        <div className='flex flex-col gap-3'>
          <div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-3'>
            <label
              htmlFor='csv-file-input'
              className='flex-grow sm:flex-none dt-bg-background dark:dt-bg-background-darker px-4 py-2.5 rounded-md border dt-border-low-opacity cursor-pointer hover:dt-bg-background-darker dark:hover:brightness-110 transition text-center text-sm font-medium'
            >
              <UploadCloud size={18} className="inline mr-2 align-middle" />
              Seleccionar CSV de Almacenes
            </label>
            <input
              id='csv-file-input'
              type='file'
              accept=".csv"
              className='hidden'
              onChange={handleCsvFileChange}
            />
            <button
              onClick={handleCsvFileUpload}
              disabled={uploadingCsv || !selectedCsvFile}
              className='dt-bg-primary px-4 py-2.5 rounded-md hover:brightness-90 transition disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium w-full sm:w-auto'
            >
              {uploadingCsv ? (
                <> <Loader2 size={16} className="inline mr-2 animate-spin" /> Cargando CSV...</>
              ) : (
                'Cargar CSV'
              )}
            </button>
          </div>
          {selectedCsvFile && (
            <div className='text-xs dt-text-low-opacity break-words mt-1 px-1 truncate' title={selectedCsvFile.name}>
              Archivo seleccionado: {selectedCsvFile.name}
            </div>
          )}
        </div>

        {/* Búsqueda */}
        <div className="relative flex items-center">
          <SearchIcon size={18} className="absolute left-3 text-slate-400 dark:text-slate-500 pointer-events-none" />
          <input
            type='text'
            placeholder='Buscar almacén por nombre o dirección...'
            className='dt-bg-background dark:dt-bg-background-darker dt-text-title pl-10 pr-4 py-2.5 rounded-md border dt-border-low-opacity w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm'
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Tabla de Almacenes y Paginación */}
      {loadingWarehouses ? (
        <div className="flex flex-col items-center justify-center min-h-[300px]">
          <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
          <p className='mt-3 dt-text-title'>Cargando almacenes...</p>
        </div>
      ) : (
        filteredWarehouses.length === 0 && !loadingWarehouses ? (
          <div className="text-center py-10 dt-bg-background-inner rounded-lg shadow-md">
            <PackageSearch size={48} className="mx-auto dt-text-low-opacity mb-4" />
            <p className="dt-text-title text-lg">No se encontraron almacenes</p>
            <p className="dt-text-low-opacity text-sm mt-1">
              {searchTerm ? "Intenta con otra búsqueda." : "Parece que no hay almacenes registrados."}
            </p>
          </div>
        ) : (
          <>
            <div className='overflow-x-auto shadow-md rounded-lg'>
              <table className='min-w-[600px] w-full dt-bg-background-inner'>
                <thead className='dt-bg-background-darker'>
                  <tr>
                    <th className='text-left px-4 sm:px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider'>Nombre</th>
                    <th className='text-left px-4 sm:px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider'>Dirección</th>
                    <th className='text-left px-4 sm:px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider'>Capacidad (m²)</th>
                    <th className='text-left px-4 sm:px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider'>Estado</th>
                    <th className='text-left px-4 sm:px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider'>Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y dt-divide-low-opacity">
                  {currentWarehouses.map(warehouse => (
                    <tr
                      key={warehouse.id}
                      className='hover:dt-bg-background-darker/60 dark:hover:dt-bg-background-darker transition-colors'
                    >
                      <td className='px-4 sm:px-6 py-3 sm:py-4 text-sm whitespace-nowrap'>{warehouse.name}</td>
                      <td className='px-4 sm:px-6 py-3 sm:py-4 text-sm whitespace-normal break-words max-w-xs'>{warehouse.address}</td>
                      <td className='px-4 sm:px-6 py-3 sm:py-4 text-sm whitespace-nowrap text-center'>{warehouse.capacityM2}</td>
                      <td className='px-4 sm:px-6 py-3 sm:py-4 text-sm whitespace-nowrap'>
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          warehouse.status === WarehouseStatus.ACTIVE ? 'bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100' :
                          warehouse.status === WarehouseStatus.INACTIVE ? 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-100' :
                          'bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100'
                        }`}>
                          {warehouse.status}
                        </span>
                      </td>
                      <td className='px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-xs'>
                        <button 
                          onClick={() => handleEditWarehouse(warehouse.id)}
                          className='dt-bg-primary text-white px-2.5 py-1 rounded-md mr-2 hover:brightness-90 transition font-medium inline-flex items-center'
                        >
                          <Edit3 size={14} className="mr-1" /> Editar
                        </button>
                        <button 
                          onClick={() => handleDeleteWarehouse(warehouse.id)}
                          className='bg-red-600 text-white px-2.5 py-1 rounded-md hover:bg-red-700 transition font-medium inline-flex items-center'
                        >
                           <Trash2 size={14} className="mr-1" /> Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Controles de paginación */}
            {totalPages > 1 && (
              <nav aria-label="Pagination" className='flex flex-wrap justify-center items-center mt-6 gap-1 sm:gap-2'>
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className='p-2 text-xs sm:text-sm dt-bg-background-inner rounded-md hover:dt-bg-background-darker disabled:opacity-50 disabled:cursor-not-allowed transition'
                  aria-label="First page"
                >
                  <ChevronsLeft size={16} />
                </button>
                <button
                  onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className='p-2 text-xs sm:text-sm dt-bg-background-inner rounded-md hover:dt-bg-background-darker disabled:opacity-50 disabled:cursor-not-allowed transition'
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>
                
                {paginationItems.map((item, index) => 
                  typeof item === 'number' ? (
                    <button
                      key={`${item}-${index}`}
                      onClick={() => setCurrentPage(item)}
                      aria-current={currentPage === item ? "page" : undefined}
                      className={`px-3 py-1.5 text-xs sm:text-sm rounded-md transition min-w-[36px] ${
                        item === currentPage
                          ? 'dt-bg-primary text-white font-semibold'
                          : 'dt-bg-background-inner hover:dt-bg-background-darker'
                      }`}
                    >
                      {item}
                    </button>
                  ) : (
                    <span key={`dots-${index}`} className="px-1.5 py-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      {item} {/* ... */}
                    </span>
                  )
                )}
                
                <button
                  onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className='p-2 text-xs sm:text-sm dt-bg-background-inner rounded-md hover:dt-bg-background-darker disabled:opacity-50 disabled:cursor-not-allowed transition'
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className='p-2 text-xs sm:text-sm dt-bg-background-inner rounded-md hover:dt-bg-background-darker disabled:opacity-50 disabled:cursor-not-allowed transition'
                  aria-label="Last page"
                >
                  <ChevronsRight size={16} />
                </button>
              </nav>
            )}
          </>
        )
      )}
    </div>
  );
};

// Wrapper para QueryClientProvider
const queryClient = new QueryClient();
const WarehousesPage = () => (
  <QueryClientProvider client={queryClient}>
    <WarehousesPageContent />
  </QueryClientProvider>
);

export default WarehousesPage;
