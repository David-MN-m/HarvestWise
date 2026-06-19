import { Link } from "react-router-dom";
import { BrandLogo } from "../../brand/BrandLogo";

export function LandingFooter() {
  return (
    <footer className="landing-footer">
      <BrandLogo size="sm" variant="light" />
      <nav className="landing-footer__links" aria-label="Footer">
        <a href="#about">About</a>
        <a href="#solutions">Solutions</a>
        <a href="#features">Features</a>
        <Link to="/login">Sign in</Link>
        <Link to="/register">Register</Link>
      </nav>
      <p>© {new Date().getFullYear()} HarvestWise Technologies. Smart Farming. Better Decisions. Greater Harvests.</p>
    </footer>
  );
}
