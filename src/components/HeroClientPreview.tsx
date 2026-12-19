export function HeroClientPreview() {
  return (
    <div className="nex-enter-d2 relative mx-auto w-full max-w-[680px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-[34px] opacity-55 blur-[58px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(34, 197, 94, 0.36) 0%, rgba(248, 250, 252, 0.16) 50%, rgba(220, 38, 38, 0.36) 100%)',
        }}
      />
      <div className="relative overflow-hidden rounded-[24px] border border-white/20 bg-[#070914]/95 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.2)]">
        <img
          src={`${import.meta.env.BASE_URL}assets/hero-client-menu.svg`}
          alt="تصویر ثابت منوی اصلی Moein Client"
          className="block h-auto w-full"
          width={1024}
          height={680}
          loading="lazy"
          decoding="async"
        />
      </div>
    </div>
  );
}
