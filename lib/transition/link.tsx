import React, { useCallback } from 'react';
import { Link as RouterLink, type LinkProps as RouterLinkProps } from 'react-router-dom';

import { useTransitionRouter } from './use-transition-router';

// @ts-ignore
const supportsViewTransitions = typeof document !== 'undefined' && !!document.startViewTransition;

function isModifiedEvent(event: React.MouseEvent): boolean {
  const eventTarget = event.currentTarget as HTMLAnchorElement | SVGAElement;
  const target = eventTarget.getAttribute('target');
  return (
    (target && target !== '_self') ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    (event.nativeEvent && event.button === 1)
  );
}

function shouldPreserveDefault(e: React.MouseEvent<HTMLAnchorElement>): boolean {
  return e.currentTarget.nodeName.toUpperCase() === 'A' && isModifiedEvent(e);
}

export function Link(props: RouterLinkProps) {
  const router = useTransitionRouter();

  const { to, replace, onClick, ...rest } = props;

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (onClick) {
        onClick(e);
      }

      if (!supportsViewTransitions || shouldPreserveDefault(e)) {
        return;
      }

      e.preventDefault();

      const navigate = replace ? router.replace : router.push;
      navigate(to.toString());
    },
    [onClick, to, replace, router]
  );

  return <RouterLink {...rest} to={to} replace={replace} onClick={handleClick} />;
}
