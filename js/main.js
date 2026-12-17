(() => {
  const cfg = window.MOONLIT_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const screens = [...document.querySelectorAll('.screen')];
function go(id) {
  // Sembunyikan seluruh halaman dan reset animasi
  screens.forEach(screen => {
    screen.classList.remove('active');
    screen.classList.remove('page-bounce');
  });

  // Ambil halaman tujuan
  const target = document.getElementById(id);

  if (!target) {
    console.error('Halaman tidak ditemukan:', id);
    return;
  }

  // Tampilkan halaman tujuan
  target.classList.add('active');
  changeMusicForPage(id);

  // Paksa browser memperbarui layout
  void target.offsetWidth;

  // Jalankan animasi bounce
  target.classList.add('page-bounce');

  // Kembali ke posisi atas
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });

  // Jalankan confetti saat masuk halaman final
  if (id === 'final') {
    burstConfetti();
  }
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
audio.loop = true;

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

  const fileName = audio.src.split('/').pop();

  const songNames = {
    'about-you.mp3': 'About You',
    'glue-song.mp3': 'Glue Song',
    'sparks.mp3': 'Sparks'
  };

  $('trackTitle').textContent =
    option?.text || songNames[fileName] || 'A song for you';

  $('trackArtist').textContent =
    'A little melody for you ♡';
}

// ===== MUSIC FADE SYSTEM =====

const normalMusicVolume = audio.volume;
let fadeFrame = null;
let resumeMusicAfterVideo = false;

function fadeMusic(targetVolume, duration = 1000) {
  return new Promise(resolve => {
    if (fadeFrame) {
      cancelAnimationFrame(fadeFrame);
      fadeFrame = null;
    }

    const startVolume = audio.volume;
    const startTime = performance.now();

    function animateVolume(currentTime) {
      const progress = Math.min(
        (currentTime - startTime) / duration,
        1
      );

      // Smooth fade
      const eased = progress * progress * (3 - 2 * progress);

      audio.volume =
        startVolume + (targetVolume - startVolume) * eased;

      if (progress < 1) {
        fadeFrame = requestAnimationFrame(animateVolume);
      } else {
        audio.volume = targetVolume;
        fadeFrame = null;
        resolve();
      }
    }

    fadeFrame = requestAnimationFrame(animateVolume);
  });
}

// ===== AUTOMATIC MUSIC BY PAGE =====

const pageMusic = {
  greeting: 'assets/music/about-you.mp3',
  memories: 'assets/music/glue-song.mp3',
  video: 'assets/music/glue-song.mp3',
  poetry: 'assets/music/sparks.mp3',
  letter: 'assets/music/sparks.mp3',
  final: 'assets/music/sparks.mp3'
};

let changingMusic = false;

async function changeMusicForPage(pageId) {
  const nextTrack = pageMusic[pageId];

  if (!nextTrack) return;
  if (audio.getAttribute('src') === nextTrack) return;
  if (changingMusic) return;

  changingMusic = true;
  const wasPlaying = !audio.paused;

  try {
    if (wasPlaying) {
      await fadeMusic(0, 900);
      audio.pause();
    }

    audio.src = nextTrack;
    audio.load();
    trackSelect.value = nextTrack;
    updateTrackInfo();

    if (wasPlaying) {
      audio.volume = 0;
      await audio.play();
      await fadeMusic(normalMusicVolume, 1500);
    }
  } catch (error) {
    console.error('Music transition error:', error);
  } finally {
    changingMusic = false;
  }
}

// ===== START MUSIC WHEN JOURNEY BEGINS =====

const startJourneyBtn = document.querySelector(
  '#welcome [data-go="login"]'
);

startJourneyBtn.addEventListener('click', async () => {
  try {
    audio.src = 'assets/music/about-you.mp3';
    audio.load();

    audio.volume = 0;
    await audio.play();

    await fadeMusic(normalMusicVolume, 1800);

  } catch (error) {
    console.error('Gagal memulai musik:', error);
  }
});

// Play / Pause dengan fade
playBtn.addEventListener('click', async () => {
  if (audio.paused) {
    try {
      audio.volume = 0;
      await audio.play();

      await fadeMusic(normalMusicVolume, 1000);
    } catch (error) {
      console.error('Audio error:', error);
      $('trackArtist').textContent = 'Periksa lokasi file musik ♡';
    }
  } else {
    await fadeMusic(0, 1000);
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
  audio.volume = 0;
  await audio.play();
  await fadeMusic(normalMusicVolume, 1000);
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
  const openLetter = document.getElementById('openLetter');
const letterPaper = document.getElementById('letterPaper');
const letterHint = document.getElementById('letterHint');

openLetter.addEventListener('click', function () {
  const isOpen = letterPaper.classList.toggle('open');

  openLetter.classList.toggle('opened', isOpen);
  letterPaper.setAttribute('aria-hidden', String(!isOpen));

  letterHint.textContent = isOpen
    ? 'A little piece of my heart, just for you ♡'
    : 'Ketuk amplopnya untuk membuka surat kecil ini.';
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

        petals.appendChild(p);

    p.style.left = (Math.random() * 95) + '%';
    p.style.setProperty('--duration', (55 + Math.random() * 20) + 's');
    p.style.setProperty('--delay', (i * 3.2) + 's');
    p.style.setProperty('--drift', (Math.random() * 34 - 17) + 'px');
    p.style.setProperty('--spin', (Math.random() * 30 - 15) + 'deg');
  }

// ===== VIDEO DAN MUSIC AUTO TRANSITION =====

const memoryVideos = document.querySelectorAll('.video-gallery video');

memoryVideos.forEach(video => {
  video.addEventListener('play', async () => {
    if (!audio.paused) {
      resumeMusicAfterVideo = true;
      await fadeMusic(0, 1000);
      audio.pause();
    }
  });

  video.addEventListener('ended', async () => {
  if (resumeMusicAfterVideo) {
    resumeMusicAfterVideo = false;

    try {
      // Pastikan volume nol sebelum musik dilanjutkan
      audio.volume = 0;

      await audio.play();

      // Kunci volume di nol sebelum memulai fade-in
      audio.volume = 0;

      // Fade-in bertahap selama 2 detik
      await fadeMusic(normalMusicVolume, 2000);

    } catch (error) {
      console.error('Music resume error:', error);
    }
  }
});
});

})();


const musicPlayer = document.querySelector('.music-player');
const hidePlayerBtn = document.getElementById('hidePlayerBtn');

const showPlayerBtn = document.createElement('button');
showPlayerBtn.className = 'show-player-btn hidden';
showPlayerBtn.innerHTML = '♫';
showPlayerBtn.setAttribute('aria-label', 'Show music player');

document.body.appendChild(showPlayerBtn);
// Player otomatis dalam keadaan minimize saat website dibuka
musicPlayer.classList.add('hidden');
showPlayerBtn.classList.remove('hidden');

hidePlayerBtn.addEventListener('click', () => {
  musicPlayer.classList.add('hidden');
  showPlayerBtn.classList.remove('hidden');
});

showPlayerBtn.addEventListener('click', () => {
  musicPlayer.classList.remove('hidden');
  showPlayerBtn.classList.add('hidden');
});


/* ===== CUSTOM MUSIC DROPDOWN ===== */

(() => {
  const dropdown = document.getElementById('customTrackDropdown');
  const trigger = document.getElementById('trackDropdownTrigger');
  const menu = document.getElementById('trackDropdownMenu');
  const selectedName = document.getElementById('selectedTrackName');
  const originalSelect = document.getElementById('trackSelect');

  if (!dropdown || !trigger || !menu || !originalSelect) return;

  const options = [...menu.querySelectorAll('.track-option')];

  function closeDropdown() {
    dropdown.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
  }

  function updateSelected(value) {
    const option = options.find(item => item.dataset.value === value);
    if (!option) return;

    selectedName.textContent = option.textContent.trim();

    options.forEach(item => {
      const active = item === option;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
  }

  trigger.addEventListener('click', () => {
    const isOpen = dropdown.classList.toggle('open');
    trigger.setAttribute('aria-expanded', String(isOpen));
  });

  options.forEach(option => {
    option.addEventListener('click', () => {
      const value = option.dataset.value;

      originalSelect.value = value;

      // Memicu event agar JavaScript music player lama tetap bekerja.
      originalSelect.dispatchEvent(
        new Event('change', { bubbles: true })
      );

      updateSelected(value);
      closeDropdown();
    });
  });

  document.addEventListener('click', event => {
    if (!dropdown.contains(event.target)) {
      closeDropdown();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeDropdown();
      trigger.focus();
    }
  });

  originalSelect.addEventListener('change', () => {
    updateSelected(originalSelect.value);
  });

  updateSelected(originalSelect.value);
})();


/* =====================================
   DIGITAL POETRY BOOK - SCRIPT
===================================== */

const poemStanzas = [
  [
    "Siapa sangka semesta begitu pandai merangkai cerita,",
    "mempertemukan dua insan dalam sebuah ketidaksengajaan.",
    "Tak ada salam yang direncanakan,",
    "tak ada janji untuk saling mengenal.",
    "Hanya canda yang sederhana,",
    "dan tawa yang mengalir tanpa beban."
  ],
  [
    "Awalnya kita hanyalah dua orang",
    "yang lebih sering saling menggoda daripada saling memahami.",
    "Teman, namun terasa seperti musuh,",
    "selalu ada alasan untuk berdebat,",
    "selalu ada cerita untuk saling mengejek.",
    "Namun ternyata,",
    "di balik setiap candaan itu,",
    "diam-diam tumbuh rasa yang tak pernah diminta."
  ],
  [
    "Entah sejak kapan",
    "wajahmu menjadi pemandangan yang ingin selalu kulihat.",
    "Tatapanmu yang teduh,",
    "senyummu yang sederhana,",
    "dan sifatmu yang begitu rupawan di mataku,",
    "perlahan membuat hatiku memilihmu",
    "tanpa pernah meminta izin pada logika."
  ],
  [
    "Kamu adalah tawa di hari-hari yang melelahkan.",
    "Kelucuanmu mampu menghapus segala penat,",
    "membuat dunia terasa lebih ringan untuk dijalani.",
    "Namun aku juga tahu,",
    "di balik senyum itu ada air mata",
    "yang kadang jatuh karena hal-hal kecil,",
    "atau mungkin karena luka yang tak pernah sempat kau ceritakan.",
    "Saat itulah aku berharap,",
    "aku bisa menjadi tempatmu bersandar,",
    "menghapus setiap tangis yang hadir,",
    "dan meyakinkanmu bahwa kamu tidak sendiri."
  ],
  [
    "Aku tak ingin hadir hanya ketika matahari bersinar.",
    "Aku ingin tetap di sisimu saat hujan datang,",
    "menemanimu ketika bahagia,",
    "menggenggam tanganmu ketika sedih,",
    "dan berjalan bersamamu melewati setiap langkah kehidupan."
  ],
  [
    "Sebab sejak mengenalmu,",
    "aku mengerti bahwa bahagia bukanlah tentang tempat yang indah,",
    "melainkan tentang dengan siapa perjalanan itu dijalani."
  ],
  [
    "Terima kasih kepada ketidaksengajaan",
    "yang mempertemukan kita.",
    "Terima kasih kepada setiap candaan",
    "yang berubah menjadi perhatian.",
    "Dan terima kasih kepada waktu",
    "yang mengubah dua hati yang dulu saling bertolak belakang",
    "menjadi dua jiwa yang kini saling mencintai."
  ],
  [
    "Jika suatu hari nanti seseorang bertanya",
    "kapan aku mulai mencintaimu,",
    "aku mungkin tak akan mampu menjawab dengan pasti.",
    "Karena cinta itu tidak datang sekaligus,",
    "ia tumbuh perlahan,",
    "di sela tawa, di balik pertengkaran,",
    "di setiap perhatian kecil yang kau berikan."
  ],
  [
    "Dan hingga hari ini,",
    "aku hanya memiliki satu harapan sederhana:",
    "semoga aku tetap menjadi orang",
    "yang menemanimu tertawa,",
    "mengusap air matamu saat dunia terasa berat,",
    "dan berjalan berdampingan denganmu",
    "hingga cerita yang berawal dari sebuah kebetulan ini",
    "menjadi kisah yang tak lagi memiliki akhir."
  ]
];

const poemContent = document.getElementById("poemContent");
const poemHeading = document.getElementById("poemHeading");
const poemPageNumber = document.getElementById("poemPageNumber");
const poemStatus = document.getElementById("poetryStatus");
const poemPauseBtn = document.getElementById("poemPauseBtn");
const poemReplayBtn = document.getElementById("poemReplayBtn");
const poemBook = document.querySelector(".book-spread");

let poemStanzaIndex = 0;
let poemLineIndex = 0;
let poemPageCount = 1;
let poemTimer = null;
let poemPaused = false;
let poemStarted = false;

const poemHeadings = [
  "Sebuah Pertemuan",
  "Dari Candaan Menjadi Rasa",
  "Tanpa Kusadari",
  "Tempatmu Bersandar",
  "Dalam Setiap Keadaan",
  "Arti Sebuah Bahagia",
  "Terima Kasih, Semesta",
  "Cinta yang Tumbuh Perlahan",
  "Satu Harapan Sederhana"
];



function showPoemLine() {
  if (poemPaused) return;

  if (poemStanzaIndex >= poemStanzas.length) {
    finishPoem();
    return;
  }

  const stanza = poemStanzas[poemStanzaIndex];
  const isMobile = window.matchMedia("(max-width: 700px)").matches;

// Judul bait
if (poemLineIndex === 0) {

  // Efek halaman buku dibalik
if (poemStanzaIndex > 0 && !isMobile) {
  const rightPage = document.querySelector('.right-page');

  rightPage.animate(
    [
      {
        transform: 'perspective(1000px) rotateY(0deg)',
        opacity: 1
      },
      {
        transform: 'perspective(1000px) rotateY(-75deg)',
        opacity: 0.5
      },
      {
        transform: 'perspective(1000px) rotateY(0deg)',
        opacity: 1
      }
    ],
    {
      duration: 1100,
      easing: 'ease-in-out'
    }
  );
}

  poemHeading.textContent = poemHeadings[poemStanzaIndex];

    if (isMobile) {
      poemPageNumber.textContent =
        "PAGE " + String(poemStanzaIndex + 1).padStart(2, "0");
    } else {
      if (poemStanzaIndex > 0) {
        poemPageCount++;
      }

      poemPageNumber.textContent =
        "PAGE " + String(poemPageCount).padStart(2, "0");

      poemContent.replaceChildren();
    }
  }

  if (!isMobile) {
    const line = document.createElement("p");
    line.className = "poem-line";
    line.textContent = stanza[poemLineIndex];

    poemContent.appendChild(line);

    if (poemContent.scrollHeight > poemContent.clientHeight) {
      line.remove();

      poemPageCount++;
      poemPageNumber.textContent =
        "PAGE " + String(poemPageCount).padStart(2, "0");

      poemContent.replaceChildren(line);
    }

    line.animate(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" }
      ],
      {
        duration: 900,
        easing: "ease",
        fill: "forwards"
      }
    );

    poemLineIndex++;

    if (poemLineIndex >= stanza.length) {
      poemStanzaIndex++;
      poemLineIndex = 0;
      poemTimer = setTimeout(showPoemLine, 3500);
    } else {
      poemTimer = setTimeout(showPoemLine, 3000);
    }

    return;
  }

  let line = poemContent.querySelector(".poem-line");

  if (!line) {
    line = document.createElement("p");
    line.className = "poem-line";
    line.textContent = stanza[poemLineIndex];
    poemContent.replaceChildren(line);

    line.animate(
      [
        { opacity: 0, transform: "translateY(18px)", filter: "blur(6px)" },
        { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }
      ],
      {
        duration: 1200,
        easing: "ease",
        fill: "forwards"
      }
    );

    poemLineIndex++;

    if (poemLineIndex >= stanza.length) {
      poemStanzaIndex++;
      poemLineIndex = 0;
    }

    poemTimer = setTimeout(showPoemLine, 3000);
    return;
  }

  line.getAnimations().forEach(animation => animation.cancel());

  const fadeOut = line.animate(
    [
      { opacity: 1, transform: "translateY(0)", filter: "blur(0)" },
      { opacity: 0, transform: "translateY(-12px)", filter: "blur(6px)" }
    ],
    {
      duration: 1000,
      easing: "ease",
      fill: "forwards"
    }
  );

  fadeOut.onfinish = () => {
    if (poemPaused) return;

    line.textContent = stanza[poemLineIndex];

    line.animate(
      [
        { opacity: 0, transform: "translateY(18px)", filter: "blur(6px)" },
        { opacity: 1, transform: "translateY(0)", filter: "blur(0)" }
      ],
      {
        duration: 1200,
        easing: "ease",
        fill: "forwards"
      }
    );

    poemLineIndex++;

    if (poemLineIndex >= stanza.length) {
      poemStanzaIndex++;
      poemLineIndex = 0;
    }

    poemTimer = setTimeout(showPoemLine, 3000);
  };
}



function finishPoem() {
  clearTimeout(poemTimer);

  poemHeading.textContent = "And Finally...";
  poemPageNumber.textContent = "WITH ALL MY HEART";

  poemContent.innerHTML = `
    <p class="poem-line">
      Semoga cerita yang berawal dari sebuah kebetulan ini
    </p>
    <p class="poem-line">
      menjadi kisah yang tak lagi memiliki akhir. ♡
    </p>
  `;

  poemStatus.textContent = "Written with all my love, just for you ♡";
  poemPauseBtn.textContent = "Replay";
  poemStarted = false;
}

function startPoem() {
  clearTimeout(poemTimer);

  poemStanzaIndex = 0;
  poemLineIndex = 0;
  poemPageCount = 1;
  poemPaused = false;
  poemStarted = true;

  poemPauseBtn.textContent = "Pause";
  poemStatus.textContent = "A little poem, made just for you ♡";

  poemContent.innerHTML = "";
  showPoemLine();
}


poemPauseBtn.addEventListener("click", () => {
  if (!poemStarted) {
    startPoem();
    return;
  }

  if (poemPaused) {
    poemPaused = false;
    poemPauseBtn.textContent = "Pause";
    showPoemLine();
  } else {
    poemPaused = true;
    clearTimeout(poemTimer);
    poemPauseBtn.textContent = "Continue";
  }
});

poemReplayBtn.addEventListener("click", startPoem);

// Mulai otomatis saat halaman puisi dibuka
document.querySelectorAll('[data-go="poetry"]').forEach(button => {
  button.addEventListener("click", () => {
    startPoem();
  });
});
