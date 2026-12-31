import { Link } from 'react-router-dom';
import { cn } from '../../utils/formatters';
import logoDark from '../../assets/interniqo-logo-dark.png';
import logoLight from '../../assets/interniqo-logo-light.png';

export function Logo({ className = '', inverted = false, compact = false }) {
  return (
    <Link
      to="/"
      className={cn(
        'group inline-flex shrink-0 items-center focus:outline-none',
        className
      )}
      aria-label="INTERNIQO Home"
    >
      <img
        src={inverted ? logoLight : logoDark}
        alt="INTERNIQO — Learn. Build. Submit. Achieve."
        className={cn(
          'w-auto object-contain transition-transform duration-200 group-hover:scale-[1.02]',
          compact ? 'h-9' : 'h-11 sm:h-12'
        )}
      />
    </Link>
  );
}
