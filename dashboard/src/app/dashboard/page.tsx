import { Fragment } from 'react';

// Este es un Server Component por defecto, lo cual es ideal para rendimiento
// ya que no necesita interactividad de cliente (hooks como useState, etc.).
export default function DashboardHomePage() {
  return (
    // Usamos un Fragment (<>...</>) porque el layout ya nos da el contenedor <main>
    <Fragment>
      {/* Encabezado específico de esta página */}
      <header>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Welcome back!
        </p>
      </header>
      
      {/* Contenido principal de la página del dashboard */}
      <div className="mt-8 flex flex-1 items-center justify-center rounded-xl border border-dashed border-gray-300 dark:border-gray-700 min-h-[60vh]">
        <div className="text-center">
            <p className="text-gray-500 dark:text-gray-400">
              Your dashboard content will be displayed here.
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              (Graphs, stats, quick actions, etc.)
            </p>
        </div>
      </div>

    </Fragment>
  );
}