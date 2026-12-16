import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useApiStatus } from '../../hooks/useApiStatus'
import Navbar from './Navbar'
import Footer from './Footer'

export default function Layout() {
  const api = useApiStatus()
  const { pathname } = useLocation()
  const currentPath = useRef(pathname)
  const main = useRef(null)

  useEffect(() => {
    if (currentPath.current === pathname) return
    currentPath.current = pathname
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="site">
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar status={api.status} />
      <main ref={main} id="main" tabIndex={-1}>
        <Outlet context={api} />
      </main>
      <Footer />
    </div>
  )
}
