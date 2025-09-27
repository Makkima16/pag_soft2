'use client';

// Asegúrate que inventoryService ahora incluye importProductsFromCsv
import { inventoryService } from '@/services/inventory';
import { getUserDetails } from '@/services/users';
import { useQuery, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { PackageSearch, UploadCloud, Search as SearchIcon, AlertTriangle, ShieldAlert, Loader2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Product } from '@/types/inventory.types';
// Quitamos la importación de warehouseServices si ya no se usa en este archivo
// import { warehouseServices } from '@/services/warehouses';

// Interfaz para los datos del usuario (sin cambios)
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


const InventoryPageContent = () => {
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null); // Podría ser selectedFile: File | null
  const [uploading, setUploading] = useState(false);
  const [productos, setProductos] = useState<Product[]>([]);
  const [loadingProductos, setLoadingProductos] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 10;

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
const allowedRolesForPage = useMemo(() => ['admin', 'manager'], []);
  const allowedRolesForUpload = ['admin', 'manager'];

  const fetchProductos = async () => {
    setLoadingProductos(true);
    try {
      const data = await inventoryService.getProductos();
      const productsWithNumericPrice = data.map(p => ({
        ...p,
        price: typeof p.price === 'string' ? parseFloat(p.price) : (p.price || 0), // Asegurar que price sea número
      }));
      setProductos(productsWithNumericPrice);
    } catch (error) {
      console.error('Error cargando inventario:', error);
    } finally {
      setLoadingProductos(false);
    }
  };

  useEffect(() => {
    if (userRole && allowedRolesForPage.includes(userRole)) {
      void fetchProductos();
    } else if (!isLoadingUser && userEmail && userData && userRole && !allowedRolesForPage.includes(userRole)) {
      setLoadingProductos(false);
    }
  }, [userRole, isLoadingUser, userEmail, userData, allowedRolesForPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      if (e.target.files.length > 1) {
        alert("Por favor, selecciona solo un archivo CSV para productos.");
        e.target.value = "";
        setSelectedFiles(null);
        return;
      }
      if (e.target.files[0] && e.target.files[0].type !== "text/csv") {
        alert("Por favor, selecciona un archivo con formato CSV.");
        e.target.value = "";
        setSelectedFiles(null);
        return;
      }
      setSelectedFiles(e.target.files);
    } else {
      setSelectedFiles(null);
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFiles || selectedFiles.length === 0) {
      alert('Por favor, seleccione un archivo CSV de productos.');
      return;
    }

    const fileToUpload = selectedFiles[0];
    setUploading(true);

    try {
      // --- MODIFICACIÓN PRINCIPAL AQUÍ ---
      // Usar inventoryService.importProductsFromCsv en lugar de warehouseServices.importCsv
      const response = await inventoryService.importProductsFromCsv(fileToUpload);
      alert('¡Archivo CSV de productos importado exitosamente!');
      console.log('Respuesta de importación de productos:', response);
      
      await fetchProductos(); // Recargar la lista de productos
      // Si usas React Query para productos también, considera invalidar la query:
      // await tanstackQueryClient.invalidateQueries({ queryKey: ['productos'] });

    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error('Error al cargar el archivo CSV de productos:', error);
        alert(`Error al cargar el archivo de productos: ${error.message}`);
      } else {
        console.error('Error desconocido:', error);
        alert('Error desconocido al cargar el archivo.');
      }
    }
  };

  // Bloques de Carga, Error y Acceso Denegado (sin cambios)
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

  if (!userRole || !allowedRolesForPage.includes(userRole)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen dt-bg-background dt-text-title p-4 text-center">
        <ShieldAlert className="h-12 w-12 text-orange-500" />
        <p className="mt-4 text-lg text-orange-600 dark:text-orange-400">Acceso Denegado</p>
        <p className="text-sm dt-text-low-opacity mt-2">
          No tienes permiso para acceder a esta página.
        </p>
        <Link href="/dashboard" className="mt-6 px-4 py-2 dt-bg-primary text-white rounded hover:brightness-90 transition">
          Volver al Dashboard
        </Link>
      </div>
    );
  }

  // Formato de precio y lógica de filtrado/paginación (sin cambios)
  const formatPrice = (price: number | string | undefined | null): string => {
    if (typeof price === 'number') {
      return `$${price.toFixed(2)}`;
    }
    if (typeof price === 'string') {
      const parsedPrice = parseFloat(price);
      if (!isNaN(parsedPrice)) {
        return `$${parsedPrice.toFixed(2)}`;
      }
    }
    return 'N/A';
  };

  const productosFiltrados = productos.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const totalPages = Math.ceil(productosFiltrados.length / productsPerPage);
  const indexLast = currentPage * productsPerPage;
  const indexFirst = indexLast - productsPerPage;
  const currentProducts = productosFiltrados.slice(indexFirst, indexLast);
  const paginationItems = getPaginationItems(currentPage, totalPages);

  return (
    <div className='container mx-auto p-4 sm:p-6 dt-text-title dt-bg-background min-h-screen'>
      <h2 className='text-2xl sm:text-4xl font-bold mb-6 sm:mb-8 text-center'>
        Gestión de Inventario
      </h2>

      {/* Sección de Carga de Archivos y Búsqueda */}
      {userRole && allowedRolesForUpload.includes(userRole) && (
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 p-4 dt-bg-background-inner rounded-lg shadow'>
          {/* Sección de Carga de Archivos */}
          <div className='flex flex-col gap-3'>
            <div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-3'>
              <label
                htmlFor='file-input' // Asegúrate que este id sea único si tienes múltiples inputs de archivo en la misma vista general
                className='flex-grow sm:flex-none dt-bg-background dark:dt-bg-background-darker px-4 py-2.5 rounded-md border dt-border-low-opacity cursor-pointer hover:dt-bg-background-darker dark:hover:brightness-110 transition text-center text-sm font-medium'
              >
                <UploadCloud size={18} className="inline mr-2 align-middle" />
                Seleccionar CSV Productos
              </label>
              <input
                id='file-input' // Asegúrate que este id sea único
                type='file'
                accept=".csv"
                className='hidden'
                onChange={handleFileChange}
              />
              <button
                onClick={handleFileUpload}
                disabled={uploading || !selectedFiles || selectedFiles.length === 0}
                className='dt-bg-primary px-4 py-2.5 rounded-md hover:brightness-90 transition disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium w-full sm:w-auto'
              >
                {uploading ? (
                  <> <Loader2 size={16} className="inline mr-2 animate-spin" /> Cargando CSV...</>
                ) : (
                  'Cargar CSV Productos'
                )}
              </button>
            </div>
            {selectedFiles && selectedFiles.length > 0 && (
              <div className='text-xs dt-text-low-opacity break-words mt-1 px-1 truncate' title={Array.from(selectedFiles)[0].name}>
                Archivo seleccionado: {Array.from(selectedFiles)[0].name}
              </div>
            )}
          </div>

          {/* Barra de Búsqueda */}
          <div className="relative flex items-center">
            <SearchIcon size={18} className="absolute left-3 text-slate-400 dark:text-slate-500 pointer-events-none" />
            <input
              type='text'
              placeholder='Buscar producto...'
              className='dt-bg-background dark:dt-bg-background-darker dt-text-title pl-10 pr-4 py-2.5 rounded-md border dt-border-low-opacity w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm'
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      )}
      
      {/* Barra de búsqueda para Dispatcher */}
      {userRole && !allowedRolesForUpload.includes(userRole) && allowedRolesForPage.includes(userRole) && (
        <div className="mb-6 p-4 dt-bg-background-inner rounded-lg shadow flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative flex items-center w-full sm:max-w-md">
            <SearchIcon size={18} className="absolute left-3 text-slate-400 dark:text-slate-500 pointer-events-none" />
            <input
              type='text'
              placeholder='Buscar producto...'
              className='dt-bg-background dark:dt-bg-background-darker dt-text-title pl-10 pr-4 py-2.5 rounded-md border dt-border-low-opacity w-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm'
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div> 
            {/* Espacio para futuros botones */}
          </div>
        </div>
      )}

      {/* Tabla de Productos y Paginación */}
      {loadingProductos ? (
        <div className="flex flex-col items-center justify-center min-h-[300px]">
          <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
          <p className='mt-3 dt-text-title'>Cargando inventario...</p>
        </div>
      ) : (
        productosFiltrados.length === 0 && !loadingProductos ? (
          <div className="text-center py-10 dt-bg-background-inner rounded-lg shadow-md">
            <PackageSearch size={48} className="mx-auto dt-text-low-opacity mb-4" />
            <p className="dt-text-title text-lg">No se encontraron productos</p>
            <p className="dt-text-low-opacity text-sm mt-1">
              {searchTerm ? "Intenta con otra búsqueda." : "Parece que no hay productos en el inventario."}
            </p>
          </div>
        ) : (
          <>
            <div className='overflow-x-auto shadow-md rounded-lg'>
              <table className='min-w-[600px] w-full dt-bg-background-inner'>
                <thead className='dt-bg-background-darker'>
                  <tr>
                    <th className='text-left px-4 sm:px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider'>Producto</th>
                    <th className='text-left px-4 sm:px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider'>Precio</th>
                    <th className='text-left px-4 sm:px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider'>Peso</th>
                    {userRole === 'admin' && <th className='text-left px-4 sm:px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider'>Acciones</th>}
                  </tr>
                </thead>
                <tbody className="divide-y dt-divide-low-opacity">
                  {currentProducts.map(item => (
                    <tr
                      key={item.id}
                      className='hover:dt-bg-background-darker/60 dark:hover:dt-bg-background-darker transition-colors'
                    >
                      <td className='px-4 sm:px-6 py-3 sm:py-4 text-sm whitespace-nowrap'>{item.name}</td>
                      <td className='px-4 sm:px-6 py-3 sm:py-4 text-sm whitespace-nowrap'>
                        {formatPrice(item.price)}
                      </td>
                      <td className='px-4 sm:px-6 py-3 sm:py-4 text-sm whitespace-nowrap'>{item.weight}kg</td>
                      {userRole === 'admin' && (
                        <td className='px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-xs'>
                          <button className='dt-bg-primary text-white px-2.5 py-1 rounded-md mr-2 hover:brightness-90 transition font-medium'>
                            Editar
                          </button>
                          <button className='bg-red-600 text-white px-2.5 py-1 rounded-md hover:bg-red-700 transition font-medium'>
                            Eliminar
                          </button>
                        </td>
                      )}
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
      {/* Aquí no hay ThemeToggle según tu código original de InventoryPageContent */}
    </div>
  );
};

// Wrapper para QueryClientProvider (sin cambios)
const queryClientInstance = new QueryClient();
const InventoryPage = () => (
  <QueryClientProvider client={queryClientInstance}>
    <InventoryPageContent />
  </QueryClientProvider>
);

export default InventoryPage;