
(() => {
  function initializeScratch() {
    const memories = document.querySelector('#memories');

    // Tunggu sampai halaman Memories terlihat
    if (!memories || !memories.classList.contains('active')) return;

    const polaroids = memories.querySelectorAll('.polaroid');

    polaroids.forEach((polaroid) => {
      if (polaroid.querySelector('.scratch-canvas')) return;

      const img = polaroid.querySelector('img');
      if (!img || !img.complete || !img.naturalWidth) return;

      const width = img.clientWidth;
      const height = img.clientHeight;

      if (!width || !height) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const canvas = document.createElement('canvas');
      canvas.className = 'scratch-canvas';
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';

      const imgRect = img.getBoundingClientRect();
      const cardRect = polaroid.getBoundingClientRect();

      canvas.style.left = (imgRect.left - cardRect.left) + 'px';
      canvas.style.top = (imgRect.top - cardRect.top) + 'px';

      polaroid.appendChild(canvas);

      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);

      // Lapisan foto buram
      ctx.save();
      ctx.filter = 'blur(13px)';
      ctx.drawImage(img, 0, 0, width, height);
      ctx.restore();

      // Lapisan warna pastel
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(255, 220, 237, 0.72)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';

      let isScratching = false;
      let revealed = false;
      let strokeCount = 0;

      function scratch(x, y) {
        if (revealed) return;

        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, 23, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        strokeCount++;

        // Periksa persentase setiap beberapa usapan
        if (strokeCount % 8 === 0) checkProgress();
      }

      function checkProgress() {
        const pixels = ctx.getImageData(
          0, 0, canvas.width, canvas.height
        ).data;

        let transparent = 0;
        let total = 0;

        for (let i = 3; i < pixels.length; i += 4 * 20) {
          total++;
          if (pixels[i] < 30) transparent++;
        }

        if (total && transparent / total >= 100) {
          revealed = true;
          canvas.classList.add('scratch-complete');
          setTimeout(() => canvas.remove(), 650);
        }
      }

      function getPosition(event) {
        const rect = canvas.getBoundingClientRect();

        return {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top
        };
      }

      canvas.addEventListener('pointerdown', (event) => {
        if (revealed) return;

        isScratching = true;
        canvas.setPointerCapture(event.pointerId);

        const pos = getPosition(event);
        scratch(pos.x, pos.y);
      });

      canvas.addEventListener('pointermove', (event) => {
        if (!isScratching || revealed) return;

        const pos = getPosition(event);
        scratch(pos.x, pos.y);
      });

      function stopScratching() {
        isScratching = false;
      }

      canvas.addEventListener('pointerup', stopScratching);
      canvas.addEventListener('pointercancel', stopScratching);
      canvas.addEventListener('lostpointercapture', stopScratching);
    });
  }

  // Coba saat halaman sudah aktif
  function tryInitialize() {
    requestAnimationFrame(initializeScratch);
  }

  // Pantau perubahan halaman aktif
  const observer = new MutationObserver(() => {
    tryInitialize();
  });

  document.querySelectorAll('.screen').forEach((screen) => {
    observer.observe(screen, {
      attributes: true,
      attributeFilter: ['class']
    });
  });

  // Jalankan juga setelah halaman selesai dimuat
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryInitialize);
  } else {
    tryInitialize();
  }
})();
