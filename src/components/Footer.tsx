import GarageLogo from './GarageLogo'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-[#0a0a0a] border-t border-[#2d2d2d] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <GarageLogo />
              <span className="text-lg font-bold tracking-wider">
                <span className="text-white">MOTOR</span>
                <span className="text-red-500">X</span>
                <span className="text-gray-400 text-sm ml-1 font-normal">GARAGE</span>
              </span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Tu taller mecánico y tienda de repuestos de confianza. Calidad, confianza y servicio profesional.
            </p>
          </div>
          <div className="garage-footer-navigation">
            <h4 className="text-white font-semibold mb-4">Navegación</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="text-gray-200 hover:text-red-300 text-sm transition-colors">Inicio</Link></li>
              <li><Link to="/productos" className="text-gray-200 hover:text-red-300 text-sm transition-colors">Productos</Link></li>
              <li><Link to="/categorias" className="text-gray-200 hover:text-red-300 text-sm transition-colors">Categorías</Link></li>
              <li><Link to="/ofertas" className="text-gray-200 hover:text-red-300 text-sm transition-colors">Ofertas</Link></li>
              <li><Link to="/contacto" className="text-gray-200 hover:text-red-300 text-sm transition-colors">Contacto</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <p className="text-gray-500 text-sm">
              &copy; {new Date().getFullYear()} MOTORX GARAGE. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
