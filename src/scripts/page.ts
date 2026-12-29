/* The header gets its line once the page moves under it */
const header = document.querySelector<HTMLElement>('header.bar')!;
const markScrolled = () => header.classList.toggle('scrolled', scrollY > 0);
markScrolled();
addEventListener('scroll', markScrolled, { passive: true });

/* Marks the section being read in the header */
const links = new Map(
  [...document.querySelectorAll<HTMLAnchorElement>('header nav a')].map((a) => [a.hash.slice(1), a])
);
const spy = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      const link = links.get(target.id);
      if (isIntersecting) link?.setAttribute('aria-current', 'true');
      else link?.removeAttribute('aria-current');
    }
  },
  /* One thin line across the upper middle, so only one section can touch it */
  { rootMargin: '-40% 0px -59% 0px' }
);
for (const id of links.keys()) {
  const section = document.getElementById(id);
  if (section) spy.observe(section);
}

/* No hover on touch screens: each cover plays once as it reaches the middle */
if (matchMedia('(hover: none)').matches) {
  const player = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('play');
        player.unobserve(target);
      }
    },
    { rootMargin: '-30% 0px -30% 0px' }
  );
  document.querySelectorAll('.tile').forEach((tile) => player.observe(tile));
}
