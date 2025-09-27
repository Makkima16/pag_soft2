import React, { Suspense } from 'react';
import VerifyForm from './VerifyForm';

export default function VerifyPage() {
  return (
    <Suspense fallback={<div>Cargando verificación...</div>}>
      <VerifyForm />
    </Suspense>
  );
}
