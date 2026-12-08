import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NavBar() {
  const { token, role, logout } = useAuth()
  return <header><nav><Link className="brand" to="/"><span aria-hidden="true">↗</span> SwiftParcel</Link>
    <div className="links">{role === 'customer' && <><NavLink to="/book">Book parcel</NavLink><NavLink to="/my-parcels">My parcels</NavLink></>}
      {role === 'agent' ? <NavLink to="/agent">Agent panel</NavLink> : <Link to="/agent-login">Agent sign in</Link>}
      {token && <button className="secondary" onClick={logout}>Sign out</button>}</div>
  </nav></header>
}
