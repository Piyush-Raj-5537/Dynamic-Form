import { Link } from 'react-router-dom';
import { FileText, Plus } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <div className="navbar-brand-icon">
            <FileText size={20} />
          </div>
          <span>FormCraft</span>
        </Link>

        <div className="navbar-actions">
          <Link to="/builder" className="btn btn-primary">
            <Plus size={16} />
            <span className="hide-mobile">New Form</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
