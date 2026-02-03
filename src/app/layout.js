import './globals.css';

export const metadata = {
  title: 'El Maicero - Productos naturales y saludables',
  description: 'Tortillas de nopal, productos keto, comidas preparadas, jugos naturales y más.',
  other: {
    'facebook-domain-verification': 'r1uxu9zevbtk3q5an6zgjsf91ykid1',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
