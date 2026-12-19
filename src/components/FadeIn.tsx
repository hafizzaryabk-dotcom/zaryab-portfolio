import { motion, type HTMLMotionProps } from 'framer-motion';
import type { ComponentType, ElementType, ReactNode } from 'react';

type FadeInProps = {
  children: ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
  as?: ElementType;
} & Omit<HTMLMotionProps<'div'>, 'children' | 'initial' | 'whileInView' | 'viewport' | 'transition'>;

const motionCache = new Map<ElementType, ComponentType<HTMLMotionProps<'div'>>>();

function getMotionComponent(as: ElementType): ComponentType<HTMLMotionProps<'div'>> {
  let comp = motionCache.get(as);
  if (!comp) {
    comp = motion.create(as) as unknown as ComponentType<HTMLMotionProps<'div'>>;
    motionCache.set(as, comp);
  }
  return comp;
}

export function FadeIn({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  className = '',
  as = 'div',
  ...rest
}: FadeInProps) {
  const Component = getMotionComponent(as);

  return (
    <Component
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{ duration, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </Component>
  );
}
