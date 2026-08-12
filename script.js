function app() {
  return {
    dark: false,
    mm: false,
    sc: false,
    s: 'hero',

    init() {
      // dark mode
      const storedTheme = localStorage.getItem('theme');
      this.dark = storedTheme === 'dark' ||
        (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
      this.applyTheme();

      this.$watch('dark', v => {
        localStorage.setItem('theme', v ? 'dark' : 'light');
        this.applyTheme();
      });

      // scroll
      window.addEventListener('scroll', () => {
        this.sc = window.scrollY > 20;
        this.updateSection();
      }, { passive: true });

      // reveal
      const io = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
      document.querySelectorAll('.reveal').forEach(el => io.observe(el));

      // year
      document.getElementById('yr').textContent = new Date().getFullYear();

      const contactForm = document.getElementById('contact-form');
      if (contactForm) {
        contactForm.addEventListener('submit', async event => {
          event.preventDefault();
          const submitButton = contactForm.querySelector('button[type="submit"]');
          const messageEl = document.getElementById('contact-form-message');
          if (messageEl) {
            messageEl.classList.add('hidden');
          }
          if (submitButton) {
            submitButton.disabled = true;
            submitButton.classList.add('opacity-70', 'cursor-not-allowed');
          }

          try {
            const response = await fetch(contactForm.action, {
              method: 'POST',
              body: new FormData(contactForm),
              headers: { Accept: 'application/json' }
            });

            if (response.ok) {
              contactForm.reset();
              if (messageEl) {
                messageEl.textContent = 'Thanks! Your message has been sent.';
                messageEl.classList.remove('hidden');
              }
            } else {
              if (messageEl) {
                messageEl.textContent = 'Please try again later. Something went wrong.';
                messageEl.classList.remove('hidden');
              }
            }
          } catch (error) {
            if (messageEl) {
              messageEl.textContent = 'Unable to send message. Please check your connection and try again.';
              messageEl.classList.remove('hidden');
            }
          } finally {
            if (submitButton) {
              submitButton.disabled = false;
              submitButton.classList.remove('opacity-70', 'cursor-not-allowed');
            }
          }
        });
      }
    },

    applyTheme() {
      if (this.dark) {
        document.documentElement.classList.add('dark');
        document.body.classList.add('bg-zinc-950', 'text-zinc-100');
        document.body.classList.remove('bg-white', 'text-zinc-900');
      } else {
        document.documentElement.classList.remove('dark');
        document.body.classList.remove('bg-zinc-950', 'text-zinc-100');
        document.body.classList.add('bg-white', 'text-zinc-900');
      }
    },

    updateSection() {
      const atBottom = (window.innerHeight + window.scrollY) >= document.body.scrollHeight - 60;
      if (atBottom) { this.s = 'contact'; return; }
      const ids = ['contact','blog','reviews','about','work','services','hero'];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 130) { this.s = id; return; }
      }
    }
  }
}
