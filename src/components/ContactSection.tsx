import { useState } from "react";

const ContactSection = () => {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Poruka poslana!");
    setFormData({ name: "", email: "", message: "" });
  };

  return (
    <section id="kontakt" className="py-20 bg-secondary">
      <div className="container max-w-[600px]">
        <h2 className="font-display text-3xl md:text-4xl font-semibold text-foreground text-center mb-12">
          Kontaktirajte nas
        </h2>
        <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-8 shadow-sm space-y-6">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Ime i prezime
            </label>
            <input
              type="text"
              placeholder="Unesite vaše ime"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all duration-200"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Email adresa
            </label>
            <input
              type="email"
              placeholder="vas@email.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all duration-200"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Vaša poruka
            </label>
            <textarea
              placeholder="Napišite nam šta vam je na umu..."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              rows={5}
              className="w-full px-4 py-3 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all duration-200 resize-y"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-primary to-primary-light text-primary-foreground font-medium py-3.5 rounded-lg hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/25 transition-all duration-300"
          >
            Pošalji poruku
          </button>
        </form>
      </div>
    </section>
  );
};

export default ContactSection;
