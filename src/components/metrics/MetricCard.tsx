import { Button, Icon, Tooltip, TooltipTrigger } from '@umami/react-zen';
import { useSpring, useTransform } from 'motion/react';
import { type KeyboardEvent, type ReactNode, useEffect } from 'react';
import { AnimatedDiv } from '@/components/common/AnimatedDiv';
import { useReducedMotion } from '@/components/hooks/useReducedMotion';
import { Info } from '@/components/icons';
import { ChangeLabel } from '@/components/metrics/ChangeLabel';
import { useMetricsBarJoined } from '@/components/metrics/MetricsBar';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

export interface MetricCardProps {
  value: number;
  previousValue?: number;
  change?: number;
  label?: string;
  tooltip?: ReactNode;
  reverseColors?: boolean;
  formatValue?: (n: any) => string;
  showLabel?: boolean;
  showChange?: boolean;
  /** Draw the card's own border and background. Defaults to off inside a joined `MetricsBar`, which provides them. */
  bordered?: boolean;
  /** Content shown under the value, such as a rating badge. */
  footer?: ReactNode;
  /** Makes the card selectable, e.g. to choose which metric a chart shows. */
  onClick?: () => void;
  selected?: boolean;
}

export const MetricCard = ({
  value = 0,
  change = 0,
  label,
  tooltip,
  reverseColors = false,
  formatValue = formatNumber,
  showLabel = true,
  showChange = false,
  bordered: borderedProp,
  footer,
  onClick,
  selected = false,
}: MetricCardProps) => {
  const joined = useMetricsBarJoined();
  const bordered = borderedProp ?? !joined;
  const reducedMotion = useReducedMotion();
  const diff = value - change;
  const pct = diff !== 0 ? ((value - diff) / diff) * 100 : value !== 0 ? 100 : 0;
  const x = Number(value) || 0;
  const p = Number(pct) || 0;
  const xSpring = useSpring(0, { stiffness: 170, damping: 26 });
  const pctSpring = useSpring(0, { stiffness: 170, damping: 26 });
  const valueText = useTransform(xSpring, n => formatValue(n));
  const pctText = useTransform(pctSpring, n => `${Math.abs(~~n)}%`);

  useEffect(() => {
    if (reducedMotion) xSpring.jump(x);
    else xSpring.set(x);
  }, [x, xSpring, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) pctSpring.jump(p);
    else pctSpring.set(p);
  }, [p, pctSpring, reducedMotion]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.();
    }
  };

  return (
    <Card
      className={cn(
        'gap-1.5 px-5 py-4',
        !bordered && 'rounded-none border-0 bg-transparent shadow-none',
        onClick &&
          'cursor-pointer transition-[box-shadow,background-color] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
        onClick && bordered && 'hover:ring-1 hover:ring-foreground',
        onClick && bordered && selected && 'ring-1 ring-foreground',
        onClick && !bordered && 'hover:bg-accent',
        onClick && !bordered && selected && 'shadow-[inset_0_-2px_0_var(--primary)]',
      )}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-pressed={onClick ? selected : undefined}
      onClick={onClick}
      onKeyDown={onClick ? handleKeyDown : undefined}
    >
      {showLabel && (
        <CardHeader className="flex min-h-5 flex-row items-center justify-between gap-2 px-0">
          <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            {label}
          </p>
          {tooltip && (
            <TooltipTrigger delay={0}>
              <Button size="sm" variant="quiet" className="-my-1 size-6 p-0">
                <Icon size="sm">
                  <Info />
                </Icon>
              </Button>
              <Tooltip placement="top">{tooltip}</Tooltip>
            </TooltipTrigger>
          )}
        </CardHeader>
      )}
      <CardContent className="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-0">
        <div className="text-2xl leading-8 font-bold tracking-tight text-foreground tabular-nums">
          <AnimatedDiv title={value?.toString()}>
            {reducedMotion ? formatValue(x) : valueText}
          </AnimatedDiv>
        </div>
        {showChange && (
          <ChangeLabel value={change} title={formatValue(change)} reverseColors={reverseColors}>
            <AnimatedDiv>{reducedMotion ? `${Math.abs(~~p)}%` : pctText}</AnimatedDiv>
          </ChangeLabel>
        )}
      </CardContent>
      {footer}
    </Card>
  );
};
