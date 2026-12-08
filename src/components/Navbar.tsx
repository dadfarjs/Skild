import { Link } from '@tanstack/react-router';
import { LogIn } from 'lucide-react';
import HeaderUser from '#/integrations/clerk/header-user';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="brand">
        <div className="mark">
          <div className="glyph" />
        </div>
        <Link to="/">
          <span>Skild</span>
        </Link>
        <ThemeToggle />
      </div>

      <div className="actions">
        {/* <Link to="/sign-in/$" className="btn-primary">
          <LogIn />
        </Link> */}
        <HeaderUser />
      </div>
    </nav>
  );
};

export default Navbar;
