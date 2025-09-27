// --- Deberías tener estos tipos en un archivo como: src/types/dealerAssignment.ts ---

/**
 * Interfaz para el DTO usado al crear una asignación de repartidor en el frontend.
 * Coincide con `CreateDealerAssignmentDto` del backend.
 */
export interface CreateDealer {
  orderId: string;    // ID de la orden
  dealerId: string;   // ID del repartidor
  date: string;       // Fecha de asignación (enviar como string ISO, ej: new Date().toISOString())
  status: string;     // Estado de la asignación
}

/**
 * Interfaz para el DTO usado al actualizar una asignación en el frontend.
 * Para PATCH, los campos son opcionales.
 */
export type UpdateDealerAssignment = Partial<CreateDealer>;

/**
 * Interfaz para el objeto DealerAssignment que se recibe del backend en el frontend.
 */
export interface DealerAssignment {
  id: string;             // ID único de la asignación
  orderId: string;        // Coincide con el backend
  dealerId: string;       // Coincide con el backend
  date: string;           // Recibido como string ISO desde el backend (originalmente Date)
  status: string;         // Coincide con el backend
  createdAt: string;      // Recibido como string ISO
  updatedAt: string;      // Recibido como string ISO
}

