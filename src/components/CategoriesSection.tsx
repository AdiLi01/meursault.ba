const categories = [
  "Esej", "Recenzija", "Analiza", "Filozofija", "Klasici",
  "Moderna", "Poezija", "Proza", "Kritika", "Teorija",
];

const CategoriesSection = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container">
        <p className="text-primary font-semibold text-xs tracking-[0.2em] uppercase mb-8">
          Kategorije
        </p>
        <div className="flex flex-wrap gap-3">
          {categories.map((cat) => (
            <button
              key={cat}
              className="px-6 py-2.5 rounded-full bg-card text-foreground text-sm font-medium border border-border hover:bg-primary hover:text-primary-foreground hover:border-primary hover:-translate-y-0.5 hover:shadow-md hover:shadow-primary/15 transition-all duration-300"
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;
