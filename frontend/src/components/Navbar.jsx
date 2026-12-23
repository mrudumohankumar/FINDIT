import { Link, NavLink } from 'react-router-dom';
import { Search, PlusCircle, UserCircle, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Navbar() {
 const {user,logout}=useAuth();
 return <header className="nav"><Link className="brand" to="/"><span className="brand-icon"><Search size={19}/></span>FINDIT<span className="dot">.</span></Link>
 <nav><NavLink to="/explore">Explore</NavLink>{user && <NavLink to="/dashboard">Dashboard</NavLink>}</nav>
 <div className="nav-actions">{user ? <><Link className="btn btn-small" to="/report"><PlusCircle size={16}/> Report item</Link><span className="welcome"><UserCircle size={16}/> {user.name}</span><button className="icon-btn" onClick={logout} title="Log out"><LogOut size={17}/></button></> : <><Link to="/login" className="nav-login">Log in</Link><Link to="/register" className="btn btn-small">Get started</Link></>}</div></header>;
}
