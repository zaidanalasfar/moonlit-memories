(() => {
  const cfg = window.MOONLIT_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const screens = [...document.querySelectorAll('.screen')];
  function go(id) {
    screens.forEach(s => s.classList.toggle('active', s.id === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (id === 'final') burstConfetti();
  }
  document.querySelectorAll('[data-go]').forEach(btn => btn.addEventListener('click', () => go(btn.dataset.go)));
  $('unlockBtn').addEventListener('click', () => {
    const entered = $('password').value.trim();
    if (entered !== String(cfg.password || '061219')) {
      $('loginError').textContent = 'Hmm, password-nya belum tepat. Coba sekali lagi ya ♡';
      $('password').focus(); return;
    }
    const name = $('guestName').value.trim() || cfg.defaultName || 'My Love';
    $('greetingName').textContent = name;
    $('loginError').textContent = '';
    go('greeting');
  });
  $('password').addEventListener('keydown', e => { if (e.key === 'Enter') $('unlockBtn').click(); });
  $('birthdayDate').textContent = cfg.birthdayDate || 'A DAY AS SPECIAL AS YOU';
  $('trackTitle').textContent = cfg.trackTitle || 'A song for you';
  $('trackArtist').textContent = cfg.trackArtist || 'Choose your favorite song';

  // Music player: browser requires a user gesture before audio can start.

// ===== DREAMY MUSIC PLAYER =====

const audio = $('bgMusic');
const playBtn = $('playBtn');
const trackSelect = $('trackSelect');

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '0:00';

  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);

  return `${min}:${String(sec).padStart(2, '0')}`;
}

function updateMusicTime() {
  $('currentTime').textContent = formatTime(audio.currentTime);

  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    $('progressFill').style.width =
      (audio.currentTime / audio.duration * 100) + '%';
  }
}

function updateTrackInfo() {
  const option = trackSelect.options[trackSelect.selectedIndex];

  $('trackTitle').textContent = option.text;
  $('trackArtist').textContent = 'A little melody for you ♡';
}

// Play / Pause
playBtn.addEventListener('click', async () => {
  if (audio.paused) {
    try {
      await audio.play();
    } catch (error) {
      console.error('Audio error:', error);
      $('trackArtist').textContent = 'Periksa lokasi file musik ♡';
    }
  } else {
    audio.pause();
  }
});

// Play button icon
audio.addEventListener('play', () => {
  playBtn.textContent = 'Ⅱ';
});

audio.addEventListener('pause', () => {
  playBtn.textContent = '▶';
});

// Timer berjalan
audio.addEventListener('timeupdate', updateMusicTime);

// Update durasi setelah metadata terbaca
audio.addEventListener('loadedmetadata', () => {
  updateMusicTime();
});

// Reset saat lagu selesai
audio.addEventListener('ended', () => {
  playBtn.textContent = '▶';
  $('currentTime').textContent = formatTime(audio.duration);
  $('progressFill').style.width = '100%';
});

// Ganti lagu
trackSelect.addEventListener('change', async () => {
  const selectedSong = trackSelect.value;

  audio.pause();
  audio.src = selectedSong;
  audio.currentTime = 0;

  $('currentTime').textContent = '0:00';
  $('progressFill').style.width = '0%';

  updateTrackInfo();

  try {
    await audio.play();
  } catch (error) {
    console.error('Tidak bisa memutar lagu:', error);
    $('trackArtist').textContent = 'Klik tombol play untuk mencoba lagi ♡';
  }
});

// Volume / mute
$('muteBtn').addEventListener('click', () => {
  audio.muted = !audio.muted;
  $('muteBtn').classList.toggle('muted', audio.muted);
});

// Initial state
updateTrackInfo();
updateMusicTime();


  // Love letter opens on tap.
  $('openLetter').addEventListener('click', () => {
    $('letterPaper').classList.toggle('open');
    $('openLetter').classList.toggle('opened');
    const opened = $('letterPaper').classList.contains('open');
    $('letterPaper').setAttribute('aria-hidden', String(!opened));
    $('letterHint').textContent = opened ? 'A little piece of my heart, just for you ♡' : 'Ketuk amplopnya untuk membuka surat kecil ini.';
  });
  // Photo lightbox. The displayed sample images can be replaced with personal photos.
  document.querySelectorAll('.polaroid').forEach(card => card.addEventListener('click', () => {
    $('lightboxImage').src = card.querySelector('img').src;
    $('lightbox').classList.add('show'); $('lightbox').setAttribute('aria-hidden','false');
  }));
  function closeLightbox(){ $('lightbox').classList.remove('show'); $('lightbox').setAttribute('aria-hidden','true'); }
  $('closeLightbox').addEventListener('click', closeLightbox);
  $('lightbox').addEventListener('click', e => { if (e.target === $('lightbox')) closeLightbox(); });
  $('wishBtn').addEventListener('click', () => { $('wishMessage').hidden = false; $('wishBtn').textContent = 'Wish Sent to the Stars ♡'; burstConfetti(); });
// ===== CONFETTI EXPLOSION =====

// ===== BIRTHDAY CONFETTI - NEW ANIMATION =====

function burstConfetti() {
  const cake = document.querySelector('.finale .cake');

  if (!cake) {
    console.error('Elemen kue tidak ditemukan!');
    return;
  }

  const rect = cake.getBoundingClientRect();

  // Titik ledakan berada tepat di tengah kue
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const symbols = ['♡', '✦', '✧', '♥', '✨', '🌸'];
  const colors = ['#f45b9a', '#87ceeb', '#af2365', '#f6b94b', '#ff91bd'];

  for (let i = 0; i < 45; i++) {
    const particle = document.createElement('span');

    particle.className = 'birthday-confetti-piece';
    particle.textContent = symbols[
      Math.floor(Math.random() * symbols.length)
    ];

    const angle = (Math.PI * 2 * i / 45) + Math.random() * 0.3;
    const distance = 90 + Math.random() * 130;

    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;

    const spin = Math.random() * 720 - 360;

    particle.style.position = 'fixed';
    particle.style.left = `${centerX}px`;
    particle.style.top = `${centerY}px`;
    particle.style.zIndex = '999999';
    particle.style.pointerEvents = 'none';
    particle.style.fontSize = `${18 + Math.random() * 12}px`;
    particle.style.color = colors[i % colors.length];
    particle.style.lineHeight = '1';
    particle.style.textShadow = '0 2px 8px rgba(255,255,255,.8)';

    document.body.appendChild(particle);

    const animation = particle.animate([
      {
        transform: 'translate(-50%, -50%) scale(0.2)',
        opacity: 0
      },
      {
        transform: 'translate(-50%, -50%) scale(1.2)',
        opacity: 1,
        offset: 0.12
      },
      {
        transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${spin}deg) scale(1)`,
        opacity: 1,
        offset: 0.65
      },
      {
        transform: `translate(calc(-50% + ${dx * 1.2}px), calc(-50% + ${dy + 170}px)) rotate(${spin + 360}deg) scale(0.6)`,
        opacity: 0
      }
    ], {
      duration: 3500 + Math.random() * 1000,
      easing: 'ease-out',
      fill: 'forwards'
    });

    animation.onfinish = () => particle.remove();
  }
} // More floating flowers with gentle, staggered movement.
  
  const petals = $('petals');
  const petalCount = 18;

  for (let i = 0; i < petalCount; i++) {
    const p = document.createElement('span');
    const flower = document.createElement('img');

    p.className = 'petal';

    flower.src = 'assets/images/tulip-bouquet.png';
    flower.alt = '';
    flower.className = 'floating-tulip';

    p.appendChild(flower);

    p.style.left = (Math.random() * 95) + '%';
    p.style.setProperty('--duration', (55 + Math.random() * 20) + 's');
    p.style.setProperty('--delay', (i * 3.2) + 's');
    p.style.setProperty('--drift', (Math.random() * 34 - 17) + 'px');
    p.style.setProperty('--spin', (Math.random() * 30 - 15) + 'deg');

    petals.appendChild(p);
  }
})();

// Hentikan background music saat video diputar
const memoryVideos = document.querySelectorAll('.video-gallery video');
const bgMusic = document.getElementById('bgMusic');

memoryVideos.forEach((video) => {
  video.addEventListener('play', () => {
    bgMusic.pause();
  });
});

const musicPlayer = document.querySelector('.music-player');
const hidePlayerBtn = document.getElementById('hidePlayerBtn');

const showPlayerBtn = document.createElement('button');
showPlayerBtn.className = 'show-player-btn hidden';
showPlayerBtn.innerHTML = '♫';
showPlayerBtn.setAttribute('aria-label', 'Show music player');

document.body.appendChild(showPlayerBtn);

hidePlayerBtn.addEventListener('click', () => {
  musicPlayer.classList.add('hidden');
  showPlayerBtn.classList.remove('hidden');
});

showPlayerBtn.addEventListener('click', () => {
  musicPlayer.classList.remove('hidden');
  showPlayerBtn.classList.add('hidden');
});