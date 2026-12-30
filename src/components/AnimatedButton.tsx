import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react';

interface CommonProps {
  children: ReactNode;
  icon?: ReactNode;
  variant?: 'default' | 'primary';
  className?: string;
}

type ButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & {
    href?: undefined;
  };

type LinkProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'> & {
    href: string;
  };

/**
 * Reusable AnimatedButton featuring:
 *  1) SVG corner-to-corner golden border draw (350ms)
 *  2) Bottom-to-top golden fill-up (420ms)
 *  3) Ivory -> near-black text + arrow nudge + soft outer glow
 *  4) Smooth reverse on exit & click scale(0.97) feedback
 */
export default function AnimatedButton(props: ButtonProps | LinkProps) {
  const { children, icon, variant = 'default', className = '' } = props;
  const classes = `anim-btn ${variant === 'primary' ? 'anim-btn-primary' : ''} ${className}`;

  const content = (
    <>
      <svg
        className="anim-btn-border"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <rect
          x="0.5"
          y="0.5"
          width="calc(100% - 1px)"
          height="calc(100% - 1px)"
          rx="2"
          ry="2"
          pathLength={100}
        />
      </svg>
      <span className="anim-btn-fill" aria-hidden="true" />
      <span className="anim-btn-content">
        <span>{children}</span>
        {icon && <span className="anim-btn-icon">{icon}</span>}
      </span>
    </>
  );

  if (typeof props.href === 'string') {
    const {
      children: _c,
      icon: _i,
      variant: _v,
      className: _cl,
      ...anchorRest
    } = props as LinkProps;
    return (
      <a className={classes} {...anchorRest}>
        {content}
      </a>
    );
  }

  const {
    children: _c,
    icon: _i,
    variant: _v,
    className: _cl,
    type = 'button',
    ...btnRest
  } = props as ButtonProps;
  return (
    <button type={type} className={classes} {...btnRest}>
      {content}
    </button>
  );
}
