const socialLinks = [
  { name: "Instagram", href: "#" },
  { name: "Facebook", href: "#" },
  { name: "Twitter", href: "#" },
  { name: "LinkedIn", href: "#" },
];

const Footer = () => {
  return (
    <footer className="py-10 bg-foreground">
      <div className="container text-center">
        <div className="flex items-center justify-center gap-8 mb-6">
          {socialLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="relative text-sm text-primary-foreground/70 hover:text-primary-foreground transition-colors duration-200 after:content-[''] after:absolute after:bottom-[-2px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
            >
              {link.name}
            </a>
          ))}
        </div>
        <p className="text-primary-foreground/50 text-sm">
          © 2026 meursault.ba — Sva prava zadržana
        </p>
      </div>
    </footer>
  );
};

export default Footer;
