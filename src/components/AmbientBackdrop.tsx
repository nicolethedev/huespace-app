import type { Swatch } from '../types';

interface AmbientBackdropProps {
  swatches?: Swatch[];
  breathing?: boolean;
  isDim: boolean;
}

export function AmbientBackdrop({
  swatches = [],
  breathing = false,
  isDim,
}: AmbientBackdropProps) {
  const c1 = swatches[0]?.hex ?? (isDim ? '#7A5F4D' : '#DFC3AE');
  const c2 = swatches[1]?.hex ?? (isDim ? '#49635A' : '#B9CEC2');
  const c3 = swatches[2]?.hex ?? (isDim ? '#565973' : '#C5C7DA');

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Subtle archival paper surface */}
      <div className="paper-grain absolute inset-0" />

      {/* Soft atmospheric colour washes */}
      <div
        className="absolute -top-24 -left-24 h-[28rem] w-[28rem] rounded-full blur-[110px] transition-colors duration-1000"
        style={{
          backgroundColor: c1,
          opacity: isDim ? 0.14 : 0.28,
        }}
      />
      <div
        className="absolute top-1/3 -right-28 h-[30rem] w-[30rem] rounded-full blur-[120px] transition-colors duration-1000"
        style={{
          backgroundColor: c2,
          opacity: isDim ? 0.13 : 0.25,
        }}
      />
      <div
        className="absolute -bottom-32 left-1/3 h-[28rem] w-[28rem] rounded-full blur-[120px] transition-colors duration-1000"
        style={{
          backgroundColor: c3,
          opacity: isDim ? 0.12 : 0.22,
        }}
      />

      {/* Quiet silent breathing halo on arrival */}
      {breathing && (
        <div
          className="animate-calm-breathe absolute top-[44%] left-1/2 h-[22rem] w-[22rem] sm:h-[28rem] sm:w-[28rem] rounded-full blur-[85px]"
          style={{
            background: isDim
              ? 'radial-gradient(circle, rgba(212,175,148,0.22) 0%, rgba(143,168,155,0.12) 48%, rgba(22,21,19,0) 75%)'
              : 'radial-gradient(circle, rgba(224,187,158,0.42) 0%, rgba(169,196,181,0.26) 48%, rgba(245,242,236,0) 75%)',
          }}
        />
      )}
    </div>
  );
}
