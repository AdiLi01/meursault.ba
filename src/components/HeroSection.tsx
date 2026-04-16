const HeroSection = () => {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(hsl(var(--hero-overlay) / 0.75), hsl(var(--hero-overlay) / 0.85)), url(https://images.unsplash.com/photo-1481627834876-b7833add8c3b?w=1920&q=80)",
        }}
      />
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto animate-fade-in">
        <h1 className="font-display text-5xl md:text-7xl lg:text-[84px] font-semibold text-primary-foreground mb-2 text-shadow-hero leading-tight">
          Književnost
        </h1>
        <p className="font-display text-5xl md:text-7xl lg:text-[84px] font-semibold italic text-primary-light mb-8 text-shadow-hero leading-tight">
          koja inspiriše
        </p>
        <p className="text-primary-foreground/80 text-lg md:text-[22px] mb-10 max-w-2xl mx-auto font-body leading-relaxed">
          Zaronite u svijet literature kroz eseje, recenzije i duboke analize koje istražuju ljudsko iskustvo
        </p>
        <a
          href="#članci"
          className="inline-block bg-gradient-to-r from-primary to-primary-light text-primary-foreground font-medium px-10 py-4 rounded-lg hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/25 transition-all duration-300 text-base"
        >
          Istraži članke
        </a>
      </div>
    </section>
  );
};

export default HeroSection;
