'use client'; // ¡Importante!

import React, { Suspense } from 'react';
import VerifyFormComponent from './VerifyForm';

export default function VerifyPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <VerifyFormComponent />
    </Suspense>
  );
}
