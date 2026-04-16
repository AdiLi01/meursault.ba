const AboutSection = () => {
  return (
    <section id="o-nama" className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary-light" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.1)_0%,_transparent_70%)]" />
      <div className="relative z-10 container text-center max-w-3xl mx-auto">
        <h2 className="font-display text-4xl md:text-[48px] font-semibold text-primary-foreground mb-6 leading-tight">
          O nama
        </h2>
        <p className="text-primary-foreground/90 text-lg md:text-[20px] leading-relaxed">
          Meursault.ba je književni blog posvećen dubokoj analizi i promišljanju o
          literaturi. Naš tim strastvenih čitatelja i pisaca donosi vam eseje,
          recenzije i kritike koje istražuju suštinu ljudskog iskustva kroz
          književnost. Vjerujemo da riječi imaju moć da mijenjaju perspektive i
          otvaraju nove horizonte razumijevanja.
        </p>
      </div>
    </section>
  );
};

export default AboutSection;
