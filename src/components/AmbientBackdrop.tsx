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
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle archival paper surface */}
      <div className="paper-grain absolute inset-0" />

      {/* Soft atmospheric colour washes */}
      <div
        className="absolute -top-24 -left-24 h-[28rem] w-[28rem] rounded-full blur-[110px] transition-colors duration-1000"
        style={{
          backgroundColor: c1,
          opacity: isDim ? 0.16 : 0.34,
        }}
      />
      <div
        className="absolute top-1/3 -right-28 h-[30rem] w-[30rem] rounded-full blur-[120px] transition-colors duration-1000"
        style={{
          backgroundColor: c2,
          opacity: isDim ? 0.15 : 0.3,
        }}
      />
      <div
        className="absolute -bottom-32 left-1/3 h-[28rem] w-[28rem] rounded-full blur-[120px] transition-colors duration-1000"
        style={{
          backgroundColor: c3,
          opacity: isDim ? 0.14 : 0.26,
        }}
      />

      {/* Quiet silent breathing halo on arrival */}
      {breathing && (
        <>
          <div
            className="animate-calm-breathe absolute top-[45%] left-1/2 h-[22rem] w-[22rem] rounded-full blur-[65px] sm:h-[30rem] sm:w-[30rem]"
            style={{
              background: isDim
                ? 'radial-gradient(circle, rgba(218,176,146,0.34) 0%, rgba(143,174,158,0.2) 48%, rgba(22,21,19,0) 74%)'
                : 'radial-gradient(circle, rgba(224,178,144,0.58) 0%, rgba(162,196,178,0.36) 50%, rgba(245,242,236,0) 76%)',
            }}
          />
          <div
            className="animate-calm-ring absolute top-[45%] left-1/2 h-[17rem] w-[17rem] rounded-full border sm:h-[24rem] sm:w-[24rem]"
            style={{
              borderColor: isDim
                ? 'rgba(241, 236, 227, 0.22)'
                : 'rgba(120, 102, 84, 0.2)',
            }}
          />
        </>
      )}
    </div>
  );
}
