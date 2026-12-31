/* WJH RoboStangs website. Every page uses this one file.
   It draws the top bar, the footer and the photo spots. */

/* ========== 1. THINGS YOU CAN CHANGE ========== */

// Leave a line as '' and it stays off the website until you fill it in.
const TEAM = {
  email: 'westjonesrobotics@gmail.com',   // the PUBLIC team email
  instagram: '',   // full links, such as 'https://www.instagram.com/...'
  facebook: '',
  youtube: '',
  photosBy: 'Jonathan James',   // photo credit at the bottom of every page
};

// The menu. The first part is the file name, the second is what people see.
const PAGES = [
  ['index.html', 'Home'],
  ['team.html', 'The Team'],
  ['join.html', 'Join'],
  ['robots.html', 'Robots'],
  ['outreach.html', 'Outreach'],
  ['sponsors.html', 'Sponsors'],
];

/* ========== 2. HOW IT WORKS ========== */

// True when you open the files on your own computer. Only then do empty photo spots show a box asking for the picture.
const ON_OUR_COMPUTER = location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname);

// Shows images/NAME.jpg straight away. If it won't load, tries it once more, then the other endings.
// Calls missing() only when there is no picture with that name at all.
const ENDINGS = ['jpg', 'jpg?again', 'png', 'jpeg', 'webp', 'JPG', 'PNG'];
function loadPicture(img, name, missing) {
  let n = 0;
  img.onerror = () => {
    if (++n < ENDINGS.length) img.src = `images/${name}.${ENDINGS[n]}`;
    else { img.onerror = null; missing(); }
  };
  img.src = `images/${name}.${ENDINGS[0]}`;
}

// The logo, in the top bar and the footer. "Team 10943" in it is white, so keep it on a dark background.
const mark = () => `<a class="mark" href="index.html" aria-label="WJH RoboStangs, Team 10943, home">
  <img src="images/logo.webp" width="384" height="340" alt=""></a>`;

const thisPage = (location.pathname.split('/').pop() || 'index').replace('.html', '');
const links = () => PAGES.map(([file, name]) =>
  `<a href="${file}"${file === thisPage + '.html' ? ' aria-current="page"' : ''}>${name}</a>`).join('');

// <site-header></site-header>
customElements.define('site-header', class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<a class="skip" href="${location.pathname}${location.search}#main">Skip the menu</a><header class="topbar">${mark()}
      <button class="menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
      <nav id="menu" aria-label="Pages">${links()}</nav></header>`;

    const menu = this.querySelector('.menu'), nav = this.querySelector('nav');
    menu.onclick = () => menu.setAttribute('aria-expanded', nav.classList.toggle('open'));
  }
});

// <site-footer></site-footer>
customElements.define('site-footer', class extends HTMLElement {
  connectedCallback() {
    const social = [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['youtube', 'YouTube']]
      .filter(([key]) => TEAM[key]).map(([key, name]) => `<a href="${TEAM[key]}">${name}</a>`).join('');
    this.innerHTML = `<footer class="band"><div class="in">
      <div class="col"><div>${mark()}</div><p>West Jones High School<br>254 Springhill Road<br>Laurel, MS 39443</p></div>
      <div><h2>Pages</h2><nav aria-label="Pages, footer">${links()}</nav></div>
      <div class="col"><h2>Get involved</h2><p>Students, mentors and sponsors are all welcome.</p>
        <div>${thisPage === 'join' ? '<a class="btn" href="sponsors.html">Sponsor the team</a>' : '<a class="btn" href="join.html">Join the team</a>'}</div>
        ${social ? `<div class="social">${social}</div>` : ''}</div>
      <p class="legal"><em>FIRST</em>®, <em>FIRST</em>® Robotics Competition and BIOCORE™ are trademarks of For Inspiration and Recognition of Science and Technology (<em>FIRST</em>). This website is run by our team, not by <em>FIRST</em>.${TEAM.photosBy ? `<br>Photos by ${TEAM.photosBy}.` : ''}</p>
    </div></footer>`;
  }
});

// <photo-spot name="magnolia-1" alt="What the picture shows"></photo-spot>
// Shows images/magnolia-1.jpg when that file exists. While a spot is empty, we see
// a box asking for the picture, and visitors to the real website see nothing.
customElements.define('photo-spot', class extends HTMLElement {
  connectedCallback() {
    const img = new Image();
    img.loading = 'lazy';   // pictures further down the page wait until you scroll near them
    img.alt = this.getAttribute('alt') || '';
    loadPicture(img, this.getAttribute('name'), () => this.askForPicture());
    this.replaceChildren(img);
  }
  askForPicture() {
    this.classList.add('empty');
    this.hidden = !ON_OUR_COMPUTER;
    const img = new Image(), ask = document.createElement('p');
    img.src = 'images/standin-badge.svg';
    img.alt = '';
    ask.className = 'ask';
    ask.innerHTML = '<b></b><span></span>';
    ask.firstChild.textContent = `images/${this.getAttribute('name')}.jpg`;
    ask.lastChild.textContent = this.getAttribute('alt') || '';
    this.replaceChildren(img, ask);
  }
});

// <team-contact></team-contact>: an email button with the address under it.
// While TEAM.email is still 'your-email@gmail.com' it shows in yellow and can't be clicked. If it's '', our school address shows instead.
customElements.define('team-contact', class extends HTMLElement {
  connectedCallback() {
    this.innerHTML = TEAM.email === 'your-email@gmail.com'
      ? `<p>Email the team: <mark>${TEAM.email}</mark></p>`
      : TEAM.email
      ? `<a class="btn" href="mailto:${TEAM.email}">Email the team</a><p class="address">${TEAM.email}</p>`
      : '<p>Write to us: WJH RoboStangs, West Jones High School, 254 Springhill Road, Laurel, MS 39443.</p>';
  }
});

document.addEventListener('DOMContentLoaded', () => {
  // The big picture at the top of the home page: images/hero.jpg. Without it, a drawing shows instead.
  const hero = document.querySelector('.hero'), photo = hero && hero.querySelector('.photo');
  if (photo) {
    const recover = () => loadPicture(photo, 'hero', () => { photo.remove(); hero.classList.remove('has-photo'); });
    if (photo.complete && !photo.naturalWidth) recover();
    else photo.onerror = recover;
  }
  // Anything with data-until="2027-03-20" disappears the day after that date.
  const now = new Date(), today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  document.querySelectorAll('[data-until]').forEach(part => { part.hidden = today > part.dataset.until; });
});

/* ========== 3D MODEL (Robots page) ========== */
// <div class="model" data-model="files/drivebase.glb"><img ...></div>
// Visitors see the picture first. The 3D files download by themselves once the box is near the screen. At the top of a page,
// that's right away. If 3D doesn't work, the picture just stays.
document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('.model').forEach(box => {
  const picture = box.querySelector('img');

  const load = async () => {
    let viewer;
    const giveUp = () => { if (viewer && picture.isConnected) viewer.remove(); };   // keep the picture
    try {
      if (!document.createElement('canvas').getContext('webgl2')) return;   // this device can't show 3D
      if (!customElements.get('model-viewer')) {
        await new Promise((ok, fail) => document.head.append(Object.assign(document.createElement('script'), { src: 'js/3d/model-viewer.js', onload: ok, onerror: fail })));
      }
      ModelViewerElement.ModelViewerElement.meshoptDecoderLocation = 'js/3d/meshopt_decoder.js';   // our own copy
      viewer = document.createElement('model-viewer');
      const settings = {
        src: box.dataset.model, alt: picture.alt, loading: 'eager', 'camera-controls': '', 'touch-action': 'pan-y', 'disable-pan': '', 'disable-zoom': '',
        'camera-orbit': '35deg 60deg 92%', 'camera-target': 'auto -0.04m auto', 'min-camera-orbit': 'auto auto 0.4m', 'max-camera-orbit': 'auto 180deg 130%',
        exposure: '0.65', 'shadow-intensity': '1', 'environment-image': 'neutral', 'interaction-prompt': 'none'
      };
      for (const name in settings) viewer.setAttribute(name, settings[name]);
      // The viewer has an invisible dot in its middle, and dragging from it does nothing. An empty one takes its place.
      viewer.innerHTML = '<span slot="pan-target"></span>';
      // Zoom only works while someone is using the model. Otherwise the mouse wheel would zoom it instead of scrolling past.
      viewer.addEventListener('pointerdown', () => viewer.removeAttribute('disable-zoom'));
      viewer.addEventListener('pointerleave', () => viewer.setAttribute('disable-zoom', ''));
      viewer.addEventListener('error', giveUp);
      viewer.addEventListener('load', () => {
        picture.remove();
        const tip = Object.assign(document.createElement('p'), { className: 'tip', textContent: 'Drag to turn it' });
        box.append(tip);
        viewer.addEventListener('camera-change', e => { if (e.detail.source === 'user-interaction') tip.remove(); });
      }, { once: true });
      box.insertBefore(viewer, picture);   // behind the picture until it's ready
    } catch { giveUp(); }
  };

  // Start when the box is within 600 pixels of the screen.
  const near = new IntersectionObserver(seen => {
    if (seen.some(s => s.isIntersecting)) { near.disconnect(); load(); }
  }, { rootMargin: '600px 0px' });
  near.observe(box);
}));
