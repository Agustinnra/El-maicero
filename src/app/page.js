import Link from 'next/link';
import Image from 'next/image';

export const metadata = {
  title: 'El Maicero - Productos naturales y saludables',
  description: 'Tortillas de nopal, productos keto, comidas preparadas, jugos naturales y más.',
  other: {
    'facebook-domain-verification': 'r1uxu9zevbtk3q5an6zgjsf91ykid1',
  },
};

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1B4332] via-[#2D6A4F] to-[#1B4332] flex flex-col items-center justify-center p-6">
      <div className="text-center max-w-2xl">
        <div className="w-32 h-32 mx-auto mb-8 relative">
          <Image src="/logo.png" alt="El Maicero" fill className="object-contain" />
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-4" style={{fontFamily: 'Fraunces, Georgia, serif'}}>
          El Maicero
        </h1>
        <p className="text-xl text-[#7CB97A] mb-2 uppercase tracking-widest">
          Natural & Saludable
        </p>
        <p className="text-white/80 text-lg mb-10 max-w-md mx-auto">
          Tortillas de nopal, productos keto, comidas preparadas, jugos naturales y más. 
          Todo hecho con ingredientes 100% naturales.
        </p>
        <Link 
          href="/tienda" 
          className="inline-flex items-center gap-3 px-10 py-4 rounded-full text-lg font-bold
                   bg-gradient-to-r from-[#F4B942] to-[#D4981F] text-[#1B4332]
                   hover:shadow-2xl hover:shadow-[#F4B942]/40 hover:scale-105
                   transition-all duration-300"
        >
          Ver Tienda
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </Link>
        <div className="mt-12 flex flex-wrap justify-center gap-6 text-white/60 text-sm">
          <span>✓ Envíos a CDMX</span>
          <span>✓ 100% Natural</span>
          <span>✓ Sin conservadores</span>
        </div>
      </div>
    </div>
  );
}
