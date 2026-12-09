import React, { useEffect, useState, useRef } from 'react';
import './Home.css';
import NavBar from '../../component/NavBar.jsx';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import aboutimg1 from '../../assets/aston-martin-showroom-hd-wallpaper-preview.jpg';
import aboutimg2 from '../../assets/kenjiro-yagi-RVEdgp-dkYY-unsplash.jpg';
import Facebook from '../../assets/facebook.png';
import Instagram from '../../assets/instagram (1).png';
import LinkedinIn from '../../assets/linkedin (1).png';
import Twitter from '../../assets/twitter.png';
import api, { reserveProduct } from '../../api/api.js';
import LoadingScreen from './LoadingScreen.jsx';

const MARQUE_LOGOS = [
  'PORSCHE',
  'ASTON MARTIN',
  'BENTLEY',
  'MERCEDES-AMG',
  'LAMBORGHINI',
  'ROLLS-ROYCE',
];

const STATS = [
  { value: '8+',   label: 'Years curating rare collector vehicles' },
  { value: '1.2k', label: 'Inspected vehicles delivered nationwide' },
  { value: '98%',  label: 'Verified buyer satisfaction score' },
];

const ADVANTAGES = [
  {
    title: 'Rigorous Certification',
    desc: 'Every vehicle undergoes an exhaustive 150-point diagnostic inspection and full historical verification.',
  },
  {
    title: 'Tailored Financial Solutions',
    desc: 'Flexible acquisition structures and concierge trade-in evaluations built around your portfolio.',
  },
  {
    title: 'White-Glove Delivery',
    desc: 'Climate-controlled flatbed transport directly to your residence with final detailing on arrival.',
  },
  {
    title: 'Bespoke Aftercare',
    desc: 'Priority scheduling for certified maintenance, protection packages, and extended powertrain coverage.',
  },
];

const FAQ_ITEMS = [
  {
    q: "Do you offer international shipping?",
    a: "Yes, we arrange secure, climate-controlled flatbed transport and covered sea freight worldwide. All shipping options include fully insured concierge customs clearance."
  },
  {
    q: "What does the ZOYR 150-point inspection include?",
    a: "It covers full mechanical diagnostics, chassis integrity checking, paint thickness analysis to detect historical accidents, engine compression tests, and a complete road test by certified technicians."
  },
  {
    q: "Can I trade-in my current exotic vehicle?",
    a: "Absolutely. We provide premium evaluations for luxury imports, sports cars, and classic vehicles. The trade-in value can be directly applied to your new acquisition."
  },
  {
    q: "Do the vehicles come with a warranty?",
    a: "Yes, all vehicles purchased through ZOYR include a comprehensive 12-month powertrain and electrical warranty, which can be extended up to 36 months."
  }
];

function Home() {
  const [data, setData] = useState([]);
  const [slides, setSlides] = useState([]);
  const [slideIndex, setSlideIndex] = useState(0);
  const isAnimatingRef = useRef(false);
  const timerRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [openFaq, setOpenFaq] = useState(null);
  const [myReservations, setMyReservations] = useState([]);

  const [loaded, setLoaded] = useState(
    () => sessionStorage.getItem('zoyr_loaded') === 'true'
  );

  const nav = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api.get('profile/')
      .then(res => { if (res.data.role === 'admin') nav('/dashboard'); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    api.get('products/my-reservations/')
      .then(res => {
        const ids = res.data.map(r => r.product.id);
        setMyReservations(ids);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-active');
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -30px 0px' }
    );
    const elements = document.querySelectorAll('.scroll-reveal');
    elements.forEach((el) => observer.observe(el));
    return () => {
      elements.forEach((el) => observer.unobserve(el));
    };
  }, [data, activeCategory]);

  useEffect(() => {
    api.get('products/?limit=24&ordering=-year')
      .then(res => {
        const list = Array.isArray(res.data) ? res.data : res.data.results ?? [];
        setData(list);
      })
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    api.get('products/?limit=5&ordering=-year')
      .then(res => {
        const list = Array.isArray(res.data) ? res.data : res.data.results ?? [];
        setSlides(list);
      })
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (slides.length < 2) return;
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      goToNext();
    }, 4000);
    return () => clearInterval(timerRef.current);
  }, [slides.length, slideIndex]);

  function goTo(i) {
    if (isAnimatingRef.current || i === slideIndex) return;
    isAnimatingRef.current = true;
    setSlideIndex(i);
    setTimeout(() => { isAnimatingRef.current = false; }, 500);
  }

  function goToNext() {
    if (isAnimatingRef.current || slides.length === 0) return;
    isAnimatingRef.current = true;
    setSlideIndex(prev => (prev + 1) % slides.length);
    setTimeout(() => { isAnimatingRef.current = false; }, 500);
  }

  function handleLoaderDone() {
    sessionStorage.setItem('zoyr_loaded', 'true');
    setLoaded(true);
  }

  async function handleAdd(id) {
    try {
      await reserveProduct(id);
      toast.success('Vehicle reserved successfully');
      setMyReservations(prev => [...prev, id]);
      setData(prev => prev.map(p => p.id === id ? { ...p, availability: 'reserved' } : p));
    } catch (err) {
      if (err.response?.status === 401) {
        toast.warning('Please login first');
        nav('/login', { state: { from: location.pathname } });
      } else if (err.response?.data?.error === "You already have an active reservation") {
        toast.warning("Finish your current reservation first");
        nav("/cart");
      } else {
        toast.error(err.response?.data?.error || 'Failed to reserve vehicle');
      }
    }
  }

  const activeSlide = slides[slideIndex];
  const activeSlideImg = activeSlide ? (activeSlide.image?.url || activeSlide.image) : null;

  return (
    <div className="aw-home">
      {!loaded && <LoadingScreen onDone={handleLoaderDone} />}

      {/* ══ NAV ══ */}
      <NavBar />

      {/* ══ HERO (Editorial Split Composition) ══ */}
      <section className="hero-section">
        <div className="aw-container hero-split">
          <div className="hero-left">
            <span className="ember-badge">Curated Fleet</span>
            <h1 className="hero-headline">
              Acquire your next{' '}
              <span className="hero-highlight-word">
                {activeSlide ? `${activeSlide.brand} ${activeSlide.model}` : 'flagship vehicle'}
              </span>{' '}
              with confidence.
            </h1>
            <p className="hero-subtitle">
              Infrastructure-grade vehicle curation. Every pre-owned luxury and performance machine is
              150-point inspected, verified, and ready for direct reservation.
            </p>

            <div className="hero-cta-row">
              <button className="btn-primary" onClick={() => nav('/product')}>
                View Inventory
              </button>
              <button
                className="btn-neutral"
                onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Explore curated
              </button>
            </div>

            {activeSlide && (
              <div className="hero-meta-pills">
                <span className="tag-pill">{activeSlide.year}</span>
                <span className="tag-pill">{activeSlide.fuel || 'Petrol'}</span>
                <span className="tag-pill">{activeSlide.kmCover?.toLocaleString() || '0'} km</span>
                <span className="filled-tag">${Number(activeSlide.price).toLocaleString()}</span>
              </div>
            )}
          </div>

          <div className="hero-right">
            {activeSlide ? (
              <div
                className="hero-feature-card"
                onClick={() => nav(`/product-details/${activeSlide.id}`)}
              >
                <div className="hero-card-media">
                  <img src={activeSlideImg} alt={activeSlide.model} />
                  <span className="hero-magenta-dot" title="Featured vehicle" />
                </div>
                <div className="hero-card-body">
                  <div className="hero-card-top">
                    <div>
                      <span className="hero-card-brand">{activeSlide.brand}</span>
                      <h3 className="hero-card-model">{activeSlide.model}</h3>
                    </div>
                    <span className="hero-card-price">${Number(activeSlide.price).toLocaleString()}</span>
                  </div>
                  <div className="hero-card-tags">
                    <span className="tag-pill">{activeSlide.year}</span>
                    <span className="tag-pill">{activeSlide.fuel || 'Petrol'}</span>
                    <span className="tag-pill">{activeSlide.kmCover?.toLocaleString() || '0'} km</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="hero-feature-card hero-card-skeleton" />
            )}

            {slides.length > 1 && (
              <div className="hero-dots">
                {slides.map((s, i) => (
                  <button
                    key={s.id || i}
                    className={`hero-dot ${i === slideIndex ? 'active' : ''}`}
                    onClick={() => goTo(i)}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ══ LOGO STRIP (Grayscale Social Proof) ══ */}
      <section className="logo-strip-section scroll-reveal">
        <div className="aw-container">
          <div className="logo-strip">
            {MARQUE_LOGOS.map((marque) => (
              <span key={marque} className="logo-strip-item">{marque}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CURATED VEHICLES (Category Card Grid) ══ */}
      <section className="products scroll-reveal" id="collection">
        <div className="aw-container">
          <div className="section-header-row">
            <div>
              <span className="section-eyebrow">Curated Selection</span>
              <h2 className="section-title">Featured Inventory</h2>
            </div>

            <div className="category-filter-strip">
              {['All', 'SUV', 'Sedan', 'Sports'].map(category => (
                <button
                  key={category}
                  className={`category-filter-btn ${activeCategory === category ? 'active' : ''}`}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="carsections">
            {(() => {
              const filteredVehicles = data.filter(car => {
                if (activeCategory === 'All') return true;
                const modelLower = car.model?.toLowerCase() || '';
                const brandLower = car.brand?.toLowerCase() || '';
                if (activeCategory === 'SUV') {
                  return modelLower.includes('x5') || modelLower.includes('sport') || modelLower.includes('velar') || modelLower.includes('cayenne') || modelLower.includes('lx');
                }
                if (activeCategory === 'Sedan') {
                  return modelLower.includes('series') || modelLower.includes('class') || modelLower.includes('530') || modelLower.includes('730') || modelLower.includes('a6') || modelLower.includes('xjl') || modelLower.includes('flying');
                }
                if (activeCategory === 'Sports') {
                  return brandLower.includes('lamborghini') || brandLower.includes('porsche') || modelLower.includes('m3') || modelLower.includes('m5') || modelLower.includes('mustang') || modelLower.includes('cooper');
                }
                return true;
              });

              const displayedVehicles = filteredVehicles.slice(0, 3);

              if (displayedVehicles.length === 0) {
                return (
                  <div className="no-filtered-results">
                    No vehicles matching the "{activeCategory}" category are currently in stock.
                  </div>
                );
              }

              return displayedVehicles.map((dt) => (
                <div
                  key={dt.id}
                  className="home-prd-card"
                  onClick={() => nav(`/product-details/${dt.id}`)}
                >
                  <div className="home-prdimg-div">
                    <img className="home-prdimg" src={dt.image?.url || dt.image} alt={dt.model} />
                  </div>

                  <div className="home-prdcard-details">
                    <div className="home-prd-header">
                      <div>
                        <span className="home-prd-brand">{dt.brand}</span>
                        <h3 className="home-prd-model">{dt.model}</h3>
                      </div>
                      <span className="home-prd-price">${Number(dt.price).toLocaleString()}</span>
                    </div>

                    <div className="home-prd-pills">
                      <span className="tag-pill">{dt.year}</span>
                      <span className="tag-pill">{dt.fuel}</span>
                      <span className="tag-pill">{dt.kmCover?.toLocaleString()} km</span>
                    </div>

                    <div className="home-prd-actions">
                      {myReservations.includes(dt.id) ? (
                        <button className="home-add-btn" disabled onClick={e => e.stopPropagation()}>
                          Reserved By You
                        </button>
                      ) : dt.availability === "sold" ? (
                        <button className="home-add-btn" disabled onClick={e => e.stopPropagation()}>
                          Sold
                        </button>
                      ) : dt.availability === "reserved" ? (
                        <button className="home-add-btn" disabled onClick={e => e.stopPropagation()}>
                          Reserved
                        </button>
                      ) : (
                        <button
                          className="home-add-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAdd(dt.id);
                          }}
                        >
                          Reserve vehicle
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ));
            })()}
          </div>

          <div className="products-footer">
            <button className="prod-view-all" onClick={() => nav('/product')}>
              <span>View Full Collection</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* ══ STATS ROW ══ */}
      <section className="stats-section scroll-reveal">
        <div className="aw-container">
          <div className="stats-row">
            {STATS.map((stat) => (
              <div className="stat-block" key={stat.value}>
                <span className="stat-number">{stat.value}</span>
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ BREAKTHROUGH IMAGE DIVIDER ══ */}
      <section className="breakthrough-section scroll-reveal">
        <div className="aw-container">
          <div className="breakthrough-img-wrap">
            <img src={aboutimg1} alt="ZOYR showroom collection" />
          </div>
        </div>
      </section>

      {/* ══ ABOUT SECTION ══ */}
      <section className="about-section scroll-reveal" id="about">
        <div className="aw-container about-stack">
          <div className="about-card">
            <div className="about-img-wrap">
              <img src={aboutimg2} alt="ZOYR showroom" />
            </div>
            <div className="about-text">
              <span className="tag-pill">01 · Our Mission</span>
              <h2 className="about-heading">
                Passionate about exceptional machines
              </h2>
              <p className="about-p">
                At ZOYR, we curate only the finest pre-owned vehicles — from iconic
                Porsches to rare collector pieces. Every car is rigorously inspected
                and hand-selected for authenticity, performance, and roadworthiness.
              </p>
              <p className="about-p">
                We don't just sell cars; we match drivers with their perfect machine.
              </p>
            </div>
          </div>

          <div className="about-card reverse">
            <div className="about-img-wrap">
              <img src={aboutimg1} alt="ZOYR showroom experience" />
            </div>
            <div className="about-text">
              <span className="tag-pill">02 · The Experience</span>
              <h2 className="about-heading">
                More than a purchase — an adventure
              </h2>
              <p className="about-p">
                Beyond selling cars, we offer personalized guidance and expert
                consultation at every step. From selecting the right model to
                arranging nationwide delivery, our team ensures your journey to
                ownership is seamless.
              </p>
              <div className="about-tags">
                <span className="tag-pill">Expert Curation</span>
                <span className="tag-pill">Nationwide Delivery</span>
                <span className="tag-pill">Full Inspection</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ DARK FEATURE BLOCK (The ZOYR Distinction) ══ */}
      <section className="advantages-section scroll-reveal">
        <div className="aw-container">
          <div className="dark-feature-shell">
            <div className="dark-feature-header">
              <div>
                <span className="ember-badge">Standard Protocol</span>
                <h2 className="dark-feature-title">The ZOYR Distinction</h2>
              </div>
              <p className="dark-feature-subtitle">
                We redefine the premium automotive buying journey through bespoke service and absolute transparency.
              </p>
            </div>

            <div className="advantages-grid">
              {ADVANTAGES.map((adv) => (
                <div className="advantage-card" key={adv.title}>
                  <div className="advantage-head">
                    <span className="advantage-arrow">→</span>
                    <h4>{adv.title}</h4>
                  </div>
                  <p>{adv.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ CLIENT TESTIMONIALS ══ */}
      <section className="testimonials-section scroll-reveal">
        <div className="aw-container">
          <div className="section-header-row">
            <div>
              <span className="section-eyebrow">Endorsements</span>
              <h2 className="section-title">Discerning Voices</h2>
            </div>
          </div>

          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="testimonial-top">
                <span className="ember-badge">Verified Buyer</span>
                <span className="tag-pill">Milan, Italy</span>
              </div>
              <p className="testimonial-text">
                “Purchasing my Porsche Panamera through ZOYR was an absolute masterclass in client services. Transparent, prompt, and the vehicle was delivered in showroom condition.”
              </p>
              <div className="testimonial-author">
                <h5>Stefano Rossi</h5>
              </div>
            </div>

            <div className="testimonial-card">
              <div className="testimonial-top">
                <span className="ember-badge">Verified Buyer</span>
                <span className="tag-pill">Zurich, Switzerland</span>
              </div>
              <p className="testimonial-text">
                “The level of professional inspection they provide gave me complete confidence in acquiring a collectible Aston Martin unseen. Truly outstanding team.”
              </p>
              <div className="testimonial-author">
                <h5>Charlotte Vance</h5>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ FAQ SECTION ══ */}
      <section className="faq-section scroll-reveal">
        <div className="aw-container">
          <div className="faq-header">
            <span className="section-eyebrow">Support</span>
            <h2 className="section-title">Frequently Asked Questions</h2>
            <p className="faq-subtitle">
              Everything you need to know about our acquisition process.
            </p>
          </div>

          <div className="faq-accordion">
            {FAQ_ITEMS.map((item, index) => {
              const isItemOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className={`faq-item ${isItemOpen ? 'open' : ''}`}
                  onClick={() => setOpenFaq(isItemOpen ? null : index)}
                >
                  <div className="faq-question">
                    <span>{item.q}</span>
                    <span className="faq-toggle">{isItemOpen ? '−' : '+'}</span>
                  </div>
                  <div className="faq-answer">
                    <p>{item.a}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer className="footer" id="contact">
        <div className="aw-container">
          <div className="footer-inner">
            <div className="footer-brand">
              <div className="footer-logo">ZOYR</div>
              <div className="footer-tagline">Curated Automotive Marketplace</div>
              <p className="footer-desc">
                Discover inspected pre-owned luxury vehicles, transparent acquisition, and direct concierge delivery.
              </p>
            </div>

            <div className="footer-col">
              <div className="footer-col-title">Navigation</div>
              <ul className="footer-links">
                <li onClick={() => nav('/')}>Home</li>
                <li onClick={() => nav('/product')}>Collection</li>
                <li onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}>About</li>
                <li onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>Contact</li>
              </ul>
            </div>

            <div className="footer-col">
              <div className="footer-col-title">Contact</div>
              <div className="footer-contact-item">support@zoyr.com</div>
              <div className="footer-contact-item">+91 12345 67890</div>
              <div className="footer-contact-item">28th Street, California, United States</div>
              <div className="socials">
                <img src={Facebook}   alt="Facebook"  className="social-icon" />
                <img src={Instagram}  alt="Instagram" className="social-icon" />
                <img src={Twitter}    alt="Twitter"   className="social-icon" />
                <img src={LinkedinIn} alt="LinkedIn"  className="social-icon" />
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 ZOYR. All rights reserved.</span>
            <span>Curated Pre-Owned Vehicles</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
