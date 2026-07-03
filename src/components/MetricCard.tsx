import CountUp from '@/components/reactbits/CountUp';
import TiltedCard from '@/components/reactbits/TiltedCard';

const CARD_GRADIENT =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#312e81"/></linearGradient></defs><rect width="400" height="200" fill="url(#g)" rx="16"/></svg>',
  );

type MetricCardProps = {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
};

export default function MetricCard({
  label,
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
}: MetricCardProps) {
  return (
    <div className="h-[120px] w-full">
      <TiltedCard
        imageSrc={CARD_GRADIENT}
        altText={label}
        containerHeight="120px"
        containerWidth="100%"
        imageHeight="120px"
        imageWidth="100%"
        showMobileWarning={false}
        showTooltip={false}
        displayOverlayContent
        scaleOnHover={1.03}
        rotateAmplitude={10}
        overlayContent={
          <div className="flex h-[120px] w-full flex-col justify-between rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-sm">
            <p className="text-xs uppercase tracking-widest text-zinc-400">{label}</p>
            <p className="text-3xl font-semibold text-white">
              {prefix}
              <CountUp to={value} duration={1.2} separator="," />
              {decimals > 0 && value % 1 !== 0 ? `.${(value % 1).toFixed(decimals).slice(2)}` : ''}
              {suffix}
            </p>
          </div>
        }
      />
    </div>
  );
}
