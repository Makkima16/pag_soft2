import { Toaster } from "react-hot-toast";

// app/login/layout.tsx
export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <section>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            success: {
              style: {
                background: '#4BB543',
                color: 'white',
              },
            },
            error: {
              style: {
                background: '#EF4444',
                color: 'white',
              },
            },
          }}
        />
      </section>


  );
}
