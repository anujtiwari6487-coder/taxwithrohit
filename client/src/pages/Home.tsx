/* Ground-truth replication style: preserve taxwithrohit.com structure, navy/teal identity, white editorial spacing, and calm professional-service tone. */
import { useState } from "react";
import { ArrowRight, Check, ChevronDown, Facebook, Instagram, Linkedin, Loader2, Menu, Twitter, X } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

const heroImage = "/manus-storage/taxwithrohit-hero_d5d30106.jpg";
const aboutImage = "https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=612,h=464,fit=crop/AE0oZ0ZDM2hDOpPO/pexels-n-voitkevich-6863515-A0xwEzMjOws1ODpR.jpg";
const servicesImage = "/manus-storage/taxwithrohit-services_c58b1cbb.jpg";
const brandMark = "https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=136,h=25,fit=crop/AE0oZ0ZDM2hDOpPO/taxwithrohit---logo-YlevperLbZUELnQ7.png";

function Brand() {
  return <a href="#home" className="brand" aria-label="Tax With Rohit home"><span>Tax</span><b>with</b><span>Rohit</span><sup>™</sup></a>;
}

function ContactForm({ compact = false }: { compact?: boolean }) {
  const submitLead = trpc.leads.create.useMutation({
    onSuccess: () => toast.success("Thanks — your enquiry has been received."),
    onError: (error) => toast.error(error.message || "We could not send your enquiry. Please try again."),
  });

  return <form className={compact ? "contact-form compact" : "contact-form"} onSubmit={(e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    submitLead.mutate({
      name: String(values.get("name") || ""),
      phone: String(values.get("phone") || ""),
      email: compact ? String(values.get("email") || "") : undefined,
      message: String(values.get("message") || ""),
    }, { onSuccess: () => form.reset() });
  }}>
    <label>Name*<input required name="name" placeholder="Your full name" /></label>
    {compact ? <label>Email*<input required name="email" type="email" placeholder="Your email address" /></label> : <label>Your Contact Number*<input required name="phone" type="tel" placeholder="Contact Number" /></label>}
    {compact && <label>Your Contact Number*<input required name="phone" type="tel" placeholder="Contact Number" /></label>}
    <label>Message*<textarea required name="message" placeholder="Enter your message" rows={compact ? 4 : 3} /></label>
    <button className="button primary" type="submit" disabled={submitLead.isPending}>{submitLead.isPending ? <><Loader2 size={16} className="spin" /> Sending</> : submitLead.isSuccess ? <>Message Sent <Check size={16} /></> : <>Submit <ArrowRight size={16} /></>}</button>
  </form>;
}

const services = [
  { title: "Taxation Services", copy: "Expert guidance on GST, income tax filing, and compliance, ensuring timely submissions and maximum tax savings. Let us handle the complexities so you can focus on growth." },
  { title: "Finance Services", copy: "From bookkeeping to financial planning, we manage your business finances with precision, helping you make informed decisions. Let us handle the complexities." },
  { title: "GST Services", copy: "Seamless GST registration and return filing, with accurate submissions and clear support for every step of your compliance journey." },
  { title: "Payroll Management", copy: "Salary processing, tax deductions, and compliance with labor laws like ESI/PF, ensuring smooth operations for your business." },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className="site-shell">
    <header className="site-header"><div className="header-inner"><Brand /><button className="mobile-menu" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X /> : <Menu />}</button>
      <nav className={menuOpen ? "nav open" : "nav"}><a href="#home" onClick={() => setMenuOpen(false)}>Home</a><a href="#services" onClick={() => setMenuOpen(false)}>Services <ChevronDown size={13} /></a><a href="#about" onClick={() => setMenuOpen(false)}>About Us</a><a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a><a href="/dashboard" className="font-bold text-teal-700">Login</a><div className="socials"><a aria-label="Facebook" href="https://www.facebook.com/" target="_blank"><Facebook size={16} /></a><a aria-label="Instagram" href="https://www.instagram.com/" target="_blank"><Instagram size={16} /></a><a aria-label="LinkedIn" href="https://www.linkedin.com/" target="_blank"><Linkedin size={16} /></a><a aria-label="Twitter" href="https://www.twitter.com/" target="_blank"><Twitter size={16} /></a></div><a className="header-phone" href="tel:+919125372503">+91 - 9125372503</a></nav>
    </div></header>

    <main>
      <section id="home" className="hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(12,16,23,.86), rgba(12,16,23,.56)), url(${heroImage})` }}><div className="hero-grid"><div className="hero-copy"><p className="eyebrow light">Tax & GST Made Easy!</p><h1>Comprehensive Taxation and Finance Services for your Business</h1><p className="hero-lede">Expert solutions in GST, Income Tax, Fssai, Trademark, Payroll Management, and Accounting Services.</p><a className="button outline" href="#contact">Get Started <ArrowRight size={16} /></a></div><ContactForm /></div><div className="value-strip"><div><strong>GST Registration</strong><span>Streamlined GST registration for your business needs.</span></div><div><strong>Payroll Management</strong><span>Efficient payroll management tailored for your organization.</span></div><div><strong>Finance Services</strong><span>Accurate finance services to ensure compliance.</span></div></div></section>

      <section id="about" className="intro section"><div className="intro-copy"><p className="eyebrow">Our commitment</p><h2>Quality Work<br />Through Dedication</h2><p>We pride ourselves on offering high-quality, reliable services in the areas of taxation, GST, finance, and payroll. Our commitment to excellence stems from a deep dedication to our clients’ needs. We understand that navigating the complexities of tax regulations and GST compliance can be overwhelming, and our goal is to simplify these processes for individuals and businesses alike.</p><a className="text-link" href="#contact">Contact <ArrowRight size={17} /></a></div><div className="image-frame"><img src={aboutImage} alt="Organized tax and finance planning desk" /></div></section>

      <section className="split-section section"><div className="split-image"><img src={servicesImage} alt="Business professionals reviewing financial reports" /></div><div className="split-copy"><p className="eyebrow">Why Tax With Rohit</p><h2>Struggling with Tax Calculations or GST Filing? Look No Further!</h2><p>Managing your taxes and GST filing can be overwhelming, especially with ever-changing regulations and deadlines. But don’t worry—TAXWITHROHIT is here to simplify the process for you.</p><h3>Why Choose TAXWITHROHIT?</h3><ul className="check-list"><li><Check /> <span><b>Expert Assistance</b><small>Clear support from experienced professionals.</small></span></li><li><Check /> <span><b>Affordable Pricing</b><small>Practical solutions designed around your needs.</small></span></li><li><Check /> <span><b>Timely Compliance</b><small>Stay on track with confident, timely filing.</small></span></li></ul></div></section>

      <section id="services" className="services section"><div className="section-heading"><p className="eyebrow">What we do</p><h2>Our Services</h2><p>Explore our comprehensive range of services tailored for your business needs and financial success.</p></div><div className="service-grid">{services.map((service, i) => <article className="service-card" key={service.title}><div className="service-number">0{i + 1}</div><h3>{service.title}</h3><p>{service.copy}</p><a className="text-link" href="#contact">Contact US <ArrowRight size={16} /></a></article>)}</div></section>

      <section className="concerns section"><div className="section-heading"><p className="eyebrow">Clarity when it matters</p><h2>We solve the problems that slow business down.</h2></div><div className="concern-grid">{["Income Tax Confusion", "Complex GST Filing", "Fear of Penalties", "Payroll Management Issues", "Cost-Effective Solutions", "Bookkeeping Hassles"].map((title, i) => <div className="concern" key={title}><span>0{i + 1}</span><div><h3>{title}</h3><p>{["Streamline your business with expert GST registration services for hassle-free compliance and growth.", "Overwhelmed by GST returns? We handle everything from registration to filing, ensuring timely and accurate submissions.", "Worried about late filings or incorrect submissions? Our timely services help you stay compliant.", "Finding payroll a burden? We manage salary processing, tax deductions, and compliance with ESI/PF.", "Expert taxation, finance, and payroll solutions at affordable prices, without sacrificing quality.", "Precise bookkeeping services to keep your finances in order and support informed decisions."][i]}</p></div></div>)}</div></section>

      <section id="contact" className="contact-band"><div><img className="brand-mark" src={brandMark} alt="Tax With Rohit mark" /><p className="eyebrow light">Let’s make compliance simple</p><h2>Have a question about your taxes?</h2><p>Reach out for straightforward guidance and dependable financial support.</p><div className="contact-details"><a href="mailto:anujtiwari12387@gmail.com">anujtiwari12387@gmail.com</a><a href="tel:+919125372503">+91 9125372503</a></div></div><ContactForm compact /></section>
    </main>

    <footer className="footer"><div><Brand /><p>Taxation, GST, finance, payroll, and accounting services for confident business decisions.</p></div><div className="footer-links"><a href="#services">Services</a><a href="#about">About Us</a><a href="#contact">Contact</a></div><div className="footer-legal"><span>© 2026 TaxwithRohit. All rights reserved.</span><a href="#home">Privacy Policy</a><a href="#home">Terms and Conditions</a></div></footer><a className="whatsapp" href="https://wa.me/919125372503" target="_blank" aria-label="Open WhatsApp">◔</a>
  </div>;
}
