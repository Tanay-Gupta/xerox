/* eslint-disable */
/**
 * The print studio: draws the thermal preview, runs the doodle pad and sends prints.
 *
 * mountStudio() binds to the DOM from studio-markup.js and returns { destroy, switchMode }.
 * destroy() removes window/document listeners and timers.
 */
import * as api from '@/lib/api';

export function mountStudio(opts = {}) {
    const cleanups = [];
    let destroyed = false;
    const on = (target, type, fn, options) => {
      target.addEventListener(type, fn, options);
      cleanups.push(() => target.removeEventListener(type, fn, options));
    };

    const SAMPLE_PHOTOS = [
      { src: '/samples/sunny-cat.jpg', caption: 'afternoon sunbeam!' },
      { src: '/samples/cafe-table.jpg', caption: 'table for one' },
      { src: '/samples/brick-bike.jpg', caption: 'left her here in 2019' }
    ];

    /* =========================================================================
       2. STUDIO PRESETS & TEMPLATES
    ========================================================================= */
    const QUOTE_PRESETS = [
      { label: 'Drink water', text: 'Drink some water, stretch your shoulders, and pet the next cat you see.', author: '— a friendly stranger' },
      { label: 'Be weird', text: 'Make something weird today. The internet has enough normal things already.', author: '— pawprint club' },
      { label: 'Small things', text: 'Small things still count. A tiny poem, a blurry photo, a two-minute doodle.', author: '— studio wall' },
      { label: '2 AM thought', text: 'Do cats think we are just very tall, clumsy roommates who open cans?', author: '— 2:14 AM brain' },
      { label: 'Good luck', text: 'May your coffee stay warm and your Wi-Fi never drop during a good song.', author: '— wishing you well' }
    ];

    const POEM_PRESETS = [
      {
        label: 'Small receipt',
        title: 'Small Receipt for Today',
        body: 'A warm mug on the desk,\na cloud shaped like a loaf,\none small cat asleep on the rug—\nnothing urgent,\neverything enough.'
      },
      {
        label: 'Rainy bus',
        title: 'Window Seat #4',
        body: 'Streetlights blur to neon stripes,\nraindrops race down cold glass,\nsomewhere a tiny printer whirs,\nkeeping a quiet hello.'
      },
      {
        label: 'Paper cat',
        title: '58 Millimeters',
        body: 'No colour ink, just tiny heat,\nblack dots dancing on white sheet.\nTaped beside a stranger\'s sky,\ntwo small worlds saying hi.'
      },
      {
        label: 'Midnight snack',
        title: 'Kitchen Light',
        body: 'Cold floor under sleepy feet,\nthe fridge hums a soft bassline.\nHalf a tangerine at midnight\ntastes like summer.'
      }
    ];

    const CREATIVE_TEMPLATES = [
      {
        id: 'wish-i-said',
        name: 'Things I wish I said',
        heading: 'THINGS I WISH I SAID',
        body: 'Your laugh made that whole awkward Tuesday actually worth it. I hope you are doing great out there.',
        signoff: '— unsent until now'
      },
      {
        id: 'little-reminder',
        name: 'A little reminder',
        heading: 'A LITTLE REMINDER',
        body: 'You do not have to finish everything today. Close three browser tabs and go look at a tree for 30 seconds.',
        signoff: 'PINNED FOR YOU'
      },
      {
        id: 'todays-thought',
        name: "Today's thought",
        heading: "TODAY'S THOUGHT",
        body: 'Pigeons walk like they have very important errands to run and honestly I respect the commitment.',
        signoff: 'FILED UNDER: OBSERVATIONS'
      },
      {
        id: 'tiny-love-letter',
        name: 'Tiny love letter',
        heading: 'TINY LOVE LETTER',
        body: 'To whoever reads this on the wall: I hope something unexpectedly lovely happens to you before Friday.',
        signoff: 'xoxo, the internet'
      },
      {
        id: 'internet-wisdom',
        name: 'Internet wisdom',
        heading: 'RANDOM INTERNET WISDOM',
        body: 'Never trust a recipe that claims onions caramelize in five minutes. Good things take slow heat.',
        signoff: 'CERTIFIED FACT'
      },
      {
        id: 'cat-society',
        name: 'Cat society card',
        heading: 'CAT APPRECIATION SOCIETY',
        body: 'This certifies that the bearer solemnly swears to whisper "pspsps" to every neighborhood cat.',
        signoff: 'STAMPED WITH PAW'
      },
      {
        id: 'postcard-nowhere',
        name: 'Postcard from nowhere',
        heading: 'POSTCARD FROM NOWHERE',
        body: 'Wish you were here! The skies are pixelated, the snacks are crunchy, and the cat is supervising.',
        signoff: 'POSTMARK: THE CLOUD'
      },
      {
        id: 'for-a-stranger',
        name: 'Something for a stranger',
        heading: 'SOMETHING FOR A STRANGER',
        body: 'Hi from another time zone! I am currently listening to rain and wondering what is outside your window.',
        signoff: '— passing through'
      }
    ];

    /* =========================================================================
       3. APPLICATION STATE
    ========================================================================= */
    const state = {
      studioMode: 'photo',
      previewStyle: 'thermal', // 'thermal' | 'polaroid'
      paperWidthPx: 800,       // 800 (58mm) | 1200 (80mm), 2-bit WebP export

      // Photo mode state
      photoImg: null,
      photoCaption: 'afternoon sunbeam!',
      photoFrameColor: '#FFFFFF',
      photoRotate: 0,
      photoZoom: 100,
      photoPanX: 0,
      photoPanY: 0,
      photoContrast: 115,
      ditherMode: 'floyd',

      // Quote mode state
      quoteText: 'Drink some water, stretch your shoulders, and pet the next cat you see.',
      quoteAuthor: '— a friendly stranger',
      quoteFont: 'mono',
      quoteAlign: 'center',
      quoteStamp: 'receipt',

      // Poem mode state
      poemTitle: 'Small Receipt for Today',
      poemBody: 'A warm mug on the desk,\na cloud shaped like a loaf,\none small cat asleep on the rug—\nnothing urgent,\neverything enough.',
      poemOrnament: 'whiskers',

      // Doodle mode state
      doodleTool: 'pen',
      doodleCaption: 'little studio cat',
      doodleHasInk: false,
      doodleHistory: [],

      // Template mode state
      selectedTemplateId: 'little-reminder',
      templateHeading: CREATIVE_TEMPLATES[1].heading,
      templateBody: CREATIVE_TEMPLATES[1].body,
      templateSignoff: CREATIVE_TEMPLATES[1].signoff
    };

    /* =========================================================================
       4. DOM HELPERS & TOAST
    ========================================================================= */
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => Array.from(document.querySelectorAll(sel));
    const $main = () => document.querySelector('main');

    const showToast = (msg) => opts.showToast && opts.showToast(msg);

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    // Allow generated base64 image data URLs and HTTPS/localhost backend image URLs
    function safeImageSrc(src) {
      const value = String(src || '').trim();
      if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(value)) {
        return value;
      }
      try {
        const parsed = new URL(value);
        if (
          parsed.protocol === 'https:' ||
          (parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'))
        ) {
          return parsed.href;
        }
      } catch (_) {
        // Invalid URL
      }
      return '';
    }

    function safeColor(c) {
      return /^#[0-9A-Fa-f]{3,8}$/.test(String(c || '')) ? c : '#FFF9C7';
    }

    function safeRotation(r) {
      const n = Number(r);
      return Number.isFinite(n) ? Math.max(-4, Math.min(4, n)) : 0;
    }

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const prefersReducedMotion = () => reducedMotionQuery.matches;

    // Keep aria-pressed in sync for toggle-style button groups
    function setPressed(buttons, activeBtn, activeClass = 'active') {
      buttons.forEach((b) => {
        const on = b === activeBtn;
        b.classList.toggle(activeClass, on);
        b.setAttribute('aria-pressed', String(on));
      });
    }

    /* ---------- Accessible modal manager (focus trap + restore) ---------- */
    const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    let activeModal = null;
    let modalReturnFocus = null;

    function getFocusable(container) {
      return Array.from(container.querySelectorAll(FOCUSABLE))
        .filter((el) => el.offsetParent !== null || el === document.activeElement);
    }

    function openModal(modal, initialFocusEl, returnFocusEl) {
      if (activeModal && activeModal !== modal) closeModal(activeModal, false);
      if (!activeModal) modalReturnFocus = returnFocusEl || document.activeElement;
      activeModal = modal;
      modal.classList.add('open');
      document.body.classList.add('modal-open');
      if ($main()) $main().setAttribute('inert', '');
      if ($('.site-header')) $('.site-header').setAttribute('inert', '');
      if ($('.site-footer')) $('.site-footer').setAttribute('inert', '');
      const target = initialFocusEl || getFocusable(modal)[0];
      if (target) target.focus({ preventScroll: true });
    }

    function closeModal(modal, restoreFocus = true) {
      if (!modal || !modal.classList.contains('open')) return;
      modal.classList.remove('open');
      if (modal.id === 'submitModal') stopStatusPolling();
      if (activeModal === modal) activeModal = null;
      if (!activeModal) {
        document.body.classList.remove('modal-open');
        if ($main()) $main().removeAttribute('inert');
        if ($('.site-header')) $('.site-header').removeAttribute('inert');
        if ($('.site-footer')) $('.site-footer').removeAttribute('inert');
        if (restoreFocus && modalReturnFocus && document.contains(modalReturnFocus)) {
          modalReturnFocus.focus({ preventScroll: true });
        }
        modalReturnFocus = null;
      }
    }

    function trapFocus(e) {
      if (!activeModal || e.key !== 'Tab') return;
      const items = getFocusable(activeModal);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (!activeModal.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }

    /* =========================================================================
       6. THERMAL DITHERING & LIVE PREVIEW RENDERER
    ========================================================================= */
    // Snap any 0-255 value to the nearest of the 4 thermal shades (0, 85, 170, 255)
    function quantize2Bit(v) {
      const c = v < 0 ? 0 : v > 255 ? 255 : v;
      return Math.round(c / 85) * 85;
    }

    function applyMonochromeDither(ctx, width, height, mode, contrastPct) {
      const imgData = ctx.getImageData(0, 0, width, height);
      const data = imgData.data;
      const gray = new Float32Array(width * height);
      const contrastFactor = contrastPct / 100;

      for (let i = 0, p = 0; i < data.length; i += 4, p++) {
        let lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        lum = ((lum - 128) * contrastFactor) + 128;
        gray[p] = Math.max(0, Math.min(255, lum));
      }

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = y * width + x;
          const oldVal = gray[idx];
          // 2-bit (4-shade) quantisation: 0, 85, 170, 255
          const newVal = quantize2Bit(oldVal);
          gray[idx] = newVal;
          const err = oldVal - newVal;

          if (mode === 'floyd') {
            if (x + 1 < width) gray[idx + 1] += err * (7 / 16);
            if (y + 1 < height) {
              if (x > 0) gray[idx + width - 1] += err * (3 / 16);
              gray[idx + width] += err * (5 / 16);
              if (x + 1 < width) gray[idx + width + 1] += err * (1 / 16);
            }
          } else if (mode === 'atkinson') {
            const share = err / 8;
            if (x + 1 < width) gray[idx + 1] += share;
            if (x + 2 < width) gray[idx + 2] += share;
            if (y + 1 < height) {
              if (x > 0) gray[idx + width - 1] += share;
              gray[idx + width] += share;
              if (x + 1 < width) gray[idx + width + 1] += share;
            }
            if (y + 2 < height) gray[idx + width * 2] += share;
          }
        }
      }

      for (let i = 0, p = 0; i < data.length; i += 4, p++) {
        const v = quantize2Bit(gray[p]);
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = 255;
      }
      ctx.putImageData(imgData, 0, 0);
    }

    function getSourceSize(src) {
      if (!src) return null;
      if (src instanceof HTMLCanvasElement) return { w: src.width, h: src.height };
      if (src.complete && src.naturalWidth > 0) return { w: src.naturalWidth, h: src.naturalHeight };
      return null;
    }

    function drawCroppedPhoto(ctx, img, boxX, boxY, boxSize) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(boxX, boxY, boxSize, boxSize);
      ctx.clip();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(boxX, boxY, boxSize, boxSize);

      const size = getSourceSize(img);
      if (size) {
        const rotated = state.photoRotate % 180 !== 0;
        const baseScale = Math.max(boxSize / size.w, boxSize / size.h);
        const scale = baseScale * (state.photoZoom / 100);
        const drawW = size.w * scale;
        const drawH = size.h * scale;
        // Visible (post-rotation) footprint decides how far we can pan without exposing blank paper
        const visW = rotated ? drawH : drawW;
        const visH = rotated ? drawW : drawH;
        const maxPanX = Math.max(0, (visW - boxSize) / 2);
        const maxPanY = Math.max(0, (visH - boxSize) / 2);
        const panOffsetX = (state.photoPanX / 50) * maxPanX;
        const panOffsetY = (state.photoPanY / 50) * maxPanY;

        ctx.translate(boxX + boxSize / 2 + panOffsetX, boxY + boxSize / 2 + panOffsetY);
        ctx.rotate((state.photoRotate * Math.PI) / 180);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      }
      ctx.restore();
    }

    // Break a single word that is wider than the line (e.g. URLs, "aaaaaaa…")
    function splitLongWord(ctx, word, maxWidth) {
      const parts = [];
      let chunk = '';
      for (const ch of word) {
        if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
          parts.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      if (chunk) parts.push(chunk);
      return parts;
    }

    function wrapCanvasLines(ctx, text, maxWidth) {
      const paragraphs = String(text || '').replace(/\r\n?/g, '\n').split('\n');
      const lines = [];
      paragraphs.forEach((para) => {
        if (!para.trim()) {
          lines.push('');
          return;
        }
        const words = para.trim().split(/\s+/).flatMap((w) =>
          ctx.measureText(w).width > maxWidth ? splitLongWord(ctx, w, maxWidth) : [w]
        );
        let current = '';
        words.forEach((word) => {
          const test = current ? current + ' ' + word : word;
          if (ctx.measureText(test).width > maxWidth && current) {
            lines.push(current);
            current = word;
          } else {
            current = test;
          }
        });
        if (current) lines.push(current);
      });
      return lines;
    }

    // Clamp wrapped lines and add an ellipsis if text was cut off
    function clampLines(ctx, lines, maxLines, maxWidth) {
      if (lines.length <= maxLines) return lines;
      const kept = lines.slice(0, maxLines);
      let last = kept[maxLines - 1];
      while (last && ctx.measureText(last + '…').width > maxWidth) last = last.slice(0, -1);
      kept[maxLines - 1] = last.trimEnd() + '…';
      return kept;
    }

    // Shrink a single-line font until the text fits (titles, headers, sign-offs)
    function fitFont(ctx, text, weight, startPx, minPx, family, maxWidth) {
      let px = startPx;
      ctx.font = weight + ' ' + px + 'px ' + family;
      while (px > minPx && ctx.measureText(text).width > maxWidth) {
        px -= 1;
        ctx.font = weight + ' ' + px + 'px ' + family;
      }
      return px;
    }

    // Final 2-bit pass: every pixel is snapped to one of the 4 shades
    // (#000000, #555555, #AAAAAA, #FFFFFF) so the export matches the backend format.
    function enforceTrue2Bit(ctx, width, height) {
      const imgData = ctx.getImageData(0, 0, width, height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const v = quantize2Bit(lum);
        d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
      }
      ctx.putImageData(imgData, 0, 0);
    }

    function drawThermalFooter(ctx, W, y) {
      const S = W / 384;
      const is58 = W < 1000;
      const edge = Math.round(20 * S);
      ctx.save();
      ctx.strokeStyle = '#151515';
      ctx.lineWidth = Math.max(2, Math.round(2 * S));
      ctx.setLineDash([Math.round(5 * S), Math.round(4 * S)]);
      ctx.beginPath();
      ctx.moveTo(edge, y);
      ctx.lineTo(W - edge, y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#151515';
      // Same visual size as before: 12px on 384 (58mm), 16px on 576 (80mm)
      const footPx = Math.round((is58 ? 12 : 16 / 1.5) * S);
      ctx.font = '700 ' + footPx + 'px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('PAWPRINT CLUB · 2-BIT', edge, y + footPx + Math.round(7 * S));
      ctx.textAlign = 'right';
      // Local date. toISOString() is UTC and prints yesterday's date in the small hours in India
      const now = new Date();
      const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
      ctx.fillText(today + ' · ' + (is58 ? '58MM' : '80MM'), W - edge, y + footPx + Math.round(7 * S));
      ctx.restore();
    }

    // Coalesce rapid input/slider events into one render per animation frame
    let previewFrame = 0;
    function schedulePreview() {
      if (previewFrame) return;
      previewFrame = requestAnimationFrame(() => {
        previewFrame = 0;
        renderLivePreview();
      });
    }

    const photoScratch = document.createElement('canvas');

    function renderLivePreview() {
      if (previewFrame) {
        cancelAnimationFrame(previewFrame);
        previewFrame = 0;
      }
      const thermalCanvas = $('#thermalPreviewCanvas');
      const creativeCanvas = $('#creativePreviewCanvas');
      const creativeCard = $('#creativePolaroidCard');
      const W = state.paperWidthPx;
      const S = W / 384; // scale factor: all typography, borders, padding & dividers scale with W


      // Show/hide creative vs thermal preview
      const showCreative = state.previewStyle === 'polaroid';
      $('.paper-stage').classList.toggle('is-colour', showCreative);
      $('.paper-stage').classList.toggle('is-wide', W === 1200);
      creativeCard.style.display = showCreative ? 'block' : 'none';
      $('#framePicker').hidden = !(showCreative && state.studioMode === 'photo');

      const ctx = thermalCanvas.getContext('2d', { willReadFrequently: true });
      const pad = Math.round(W * 0.06);
      const innerW = W - pad * 2;
      const footerSpace = Math.round(46 * S);
      let a11yLabel = 'Print preview';

      if (state.studioMode === 'photo') {
        const photoSize = innerW;
        const capPx = Math.round(W * 0.066);
        const capLineH = Math.round(capPx * 1.1);
        ctx.font = '700 ' + capPx + 'px "Caveat", cursive';
        const capLines = state.photoCaption.trim()
          ? clampLines(ctx, wrapCanvasLines(ctx, state.photoCaption.trim(), innerW - 10 * S), 2, innerW - 10 * S)
          : [];
        const capBlock = capLines.length ? 18 * S + capLines.length * capLineH : 10 * S;
        const H = Math.round(pad + photoSize + capBlock + footerSpace + 14 * S);
        thermalCanvas.width = W;
        thermalCanvas.height = H;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, W, H);

        // Dither only the photo area on a reusable scratch canvas
        photoScratch.width = photoSize;
        photoScratch.height = photoSize;
        const octx = photoScratch.getContext('2d', { willReadFrequently: true });
        drawCroppedPhoto(octx, state.photoImg, 0, 0, photoSize);
        applyMonochromeDither(octx, photoSize, photoSize, state.ditherMode, state.photoContrast);

        ctx.drawImage(photoScratch, pad, pad);
        ctx.strokeStyle = '#151515';
        ctx.lineWidth = Math.round(2 * S);
        ctx.strokeRect(pad, pad, photoSize, photoSize);

        // Caption
        ctx.fillStyle = '#151515';
        ctx.textAlign = 'center';
        ctx.font = '700 ' + capPx + 'px "Caveat", cursive';
        capLines.forEach((line, idx) => {
          ctx.fillText(line, W / 2, pad + photoSize + 12 * S + capPx + idx * capLineH);
        });

        drawThermalFooter(ctx, W, H - footerSpace + 6 * S);
        enforceTrue2Bit(ctx, W, H);
        a11yLabel = 'Photo print preview' + (state.photoCaption.trim() ? ', captioned ' + state.photoCaption.trim() : '');

        // Also update Creative Polaroid Preview
        creativeCanvas.width = 384;
        creativeCanvas.height = 384;
        const cctx = creativeCanvas.getContext('2d');
        drawCroppedPhoto(cctx, state.photoImg, 0, 0, 384);
        creativeCard.style.backgroundColor = state.photoFrameColor;
        $('#creativePolaroidCaption').textContent = state.photoCaption || ' ';
      } else if (state.studioMode === 'quote') {
        const fontSize = state.quoteFont === 'hand' ? Math.round(W * 0.072) : Math.round(W * 0.052);
        const fontMap = {
          mono: '700 ' + fontSize + 'px "JetBrains Mono", monospace',
          serif: '700 ' + fontSize + 'px Georgia, serif',
          bold: '700 ' + fontSize + 'px "Space Grotesk", sans-serif',
          hand: '700 ' + fontSize + 'px "Caveat", cursive'
        };
        ctx.font = fontMap[state.quoteFont];
        const lines = wrapCanvasLines(ctx, state.quoteText.trim() || 'Your words go here', innerW - 16 * S);
        const lineH = Math.round(fontSize * 1.42);
        const topSpace = Math.round((state.quoteStamp === 'none' ? 36 : 74) * S);
        const author = state.quoteAuthor.trim();
        const authorBlock = author ? Math.round(30 * S) : 0;
        const H = Math.max(Math.round(300 * S), topSpace + 18 * S + lines.length * lineH + authorBlock + footerSpace + 12 * S);

        thermalCanvas.width = W;
        thermalCanvas.height = H;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#151515';

        // Header Stamp
        ctx.textAlign = 'center';
        if (state.quoteStamp === 'receipt') {
          ctx.font = '700 ' + Math.round(13 * S) + 'px "JetBrains Mono", monospace';
          ctx.fillText('*** TINY STUDIO DISPATCH ***', W / 2, 34 * S);
          ctx.fillText('----------------------------', W / 2, 52 * S);
        } else if (state.quoteStamp === 'stars') {
          ctx.font = '700 ' + Math.round(16 * S) + 'px "JetBrains Mono", monospace';
          ctx.fillText('★  ✦  ★  ✦  ★', W / 2, 42 * S);
        } else if (state.quoteStamp === 'paws') {
          ctx.font = '700 ' + Math.round(15 * S) + 'px "JetBrains Mono", monospace';
          ctx.fillText('=^._.^=  PAW NOTE  =^._.^=', W / 2, 42 * S);
        }

        // Body
        ctx.font = fontMap[state.quoteFont];
        ctx.textAlign = state.quoteAlign;
        const xPos = state.quoteAlign === 'left' ? pad + 8 * S : state.quoteAlign === 'right' ? W - pad - 8 * S : W / 2;
        const bodyTop = topSpace + 18 * S + fontSize * 0.4;
        lines.forEach((line, i) => {
          ctx.fillText(line, xPos, bodyTop + i * lineH);
        });

        // Author (shrinks to fit so long sign-offs never run off the paper)
        if (author) {
          fitFont(ctx, author, '700', Math.round(14 * S), Math.round(9 * S), '"JetBrains Mono", monospace', innerW - 16 * S);
          ctx.fillText(author, xPos, bodyTop + (lines.length - 1) * lineH + authorBlock);
        }

        drawThermalFooter(ctx, W, H - footerSpace + 6 * S);
        enforceTrue2Bit(ctx, W, H);
        a11yLabel = 'Print preview: ' + (state.quoteText.trim() || 'empty');
        mirrorThermalToPolaroidCard(thermalCanvas, creativeCanvas, creativeCard, 'a few words');
      } else if (state.studioMode === 'poem') {
        const fontSize = Math.round(W * 0.046);
        const lineH = Math.round(fontSize * 1.5);
        ctx.font = '500 ' + fontSize + 'px Georgia, serif';
        const lines = wrapCanvasLines(ctx, state.poemBody.trim() ? state.poemBody : 'Your poem goes here', innerW - 18 * S);
        const bodyTop = Math.round(112 * S);
        const H = Math.max(Math.round(330 * S), bodyTop + (lines.length - 1) * lineH + 24 * S + footerSpace);

        thermalCanvas.width = W;
        thermalCanvas.height = H;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#151515';
        ctx.textAlign = 'center';

        const title = state.poemTitle.trim() || 'Untitled Tiny Poem';
        fitFont(ctx, title, '700', Math.round(W * 0.056), Math.round(12 * S), '"Space Grotesk", sans-serif', innerW);
        ctx.fillText(title, W / 2, 46 * S);

        const ornMap = { whiskers: '=^._.^=', flowers: '✿ · ✿ · ✿', minimal: '──────────' };
        ctx.font = '700 ' + Math.round(14 * S) + 'px "JetBrains Mono", monospace';
        ctx.fillText(ornMap[state.poemOrnament] || '=^._.^=', W / 2, 74 * S);

        ctx.font = '500 ' + fontSize + 'px Georgia, serif';
        lines.forEach((line, idx) => {
          ctx.fillText(line, W / 2, bodyTop + idx * lineH);
        });

        drawThermalFooter(ctx, W, H - footerSpace + 6 * S);
        enforceTrue2Bit(ctx, W, H);
        a11yLabel = 'Poem print preview, titled ' + title;
        mirrorThermalToPolaroidCard(thermalCanvas, creativeCanvas, creativeCard, state.poemTitle || 'a tiny poem');
      } else if (state.studioMode === 'doodle') {
        const doodleSrc = $('#doodleCanvas');
        const boxSize = innerW;
        const capPx = Math.round(W * 0.06);
        const capLineH = Math.round(capPx * 1.1);
        ctx.font = '700 ' + capPx + 'px "Caveat", cursive';
        const capText = state.doodleCaption.trim() || 'drawn by hand';
        const capLines = clampLines(ctx, wrapCanvasLines(ctx, capText, innerW - 10 * S), 2, innerW - 10 * S);
        const H = Math.round(pad + boxSize + 18 * S + capLines.length * capLineH + footerSpace + 6 * S);
        thermalCanvas.width = W;
        thermalCanvas.height = H;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, W, H);

        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(doodleSrc, pad, pad, boxSize, boxSize);
        ctx.strokeStyle = '#151515';
        ctx.lineWidth = Math.round(2 * S);
        ctx.strokeRect(pad, pad, boxSize, boxSize);

        ctx.fillStyle = '#151515';
        ctx.textAlign = 'center';
        ctx.font = '700 ' + capPx + 'px "Caveat", cursive';
        capLines.forEach((line, idx) => {
          ctx.fillText(line, W / 2, pad + boxSize + 10 * S + capPx + idx * capLineH);
        });

        drawThermalFooter(ctx, W, H - footerSpace + 6 * S);
        enforceTrue2Bit(ctx, W, H);
        a11yLabel = 'Doodle print preview, titled ' + capText;
        mirrorThermalToPolaroidCard(thermalCanvas, creativeCanvas, creativeCard, state.doodleCaption || 'a doodle');
      } else if (state.studioMode === 'template') {
        const fontSize = Math.round(W * 0.048);
        const lineH = Math.round(fontSize * 1.48);
        const frame = Math.round(14 * S);
        const textX = Math.round(28 * S);
        ctx.font = '500 ' + fontSize + 'px "JetBrains Mono", monospace';
        const lines = wrapCanvasLines(ctx, state.templateBody.trim() || 'Your message goes here', W - textX * 2);
        const signoff = state.templateSignoff.trim();
        const headerH = Math.round(52 * S);
        const bodyTop = frame + headerH + Math.round(36 * S);
        const signoffBlock = signoff ? Math.round(34 * S) : Math.round(10 * S);
        const frameBottom = bodyTop + (lines.length - 1) * lineH + signoffBlock + Math.round(18 * S);
        const H = Math.max(Math.round(340 * S), frameBottom + footerSpace);
        const frameH = H - footerSpace - frame;

        thermalCanvas.width = W;
        thermalCanvas.height = H;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, W, H);

        // Outer stamp frame
        ctx.strokeStyle = '#151515';
        ctx.lineWidth = Math.round(3 * S);
        ctx.strokeRect(frame, frame, W - frame * 2, frameH);

        // Black header bar (heading shrinks to fit the bar)
        ctx.fillStyle = '#151515';
        ctx.fillRect(frame, frame, W - frame * 2, headerH);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        const heading = (state.templateHeading.trim() || 'TEMPLATE').toUpperCase();
        const headPx = fitFont(ctx, heading, '700', Math.round(W * 0.045), Math.round(10 * S), '"Space Grotesk", sans-serif', W - frame * 2 - 20 * S);
        ctx.fillText(heading, W / 2, frame + headerH / 2 + headPx * 0.36);

        // Body
        ctx.fillStyle = '#151515';
        ctx.font = '500 ' + fontSize + 'px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        lines.forEach((line, idx) => {
          ctx.fillText(line, textX, bodyTop + idx * lineH);
        });

        // Signoff sits inside the frame, right-aligned, shrinking if long
        if (signoff) {
          ctx.textAlign = 'right';
          fitFont(ctx, signoff, '700', Math.round(13 * S), Math.round(9 * S), '"JetBrains Mono", monospace', W - textX * 2);
          ctx.fillText(signoff, W - textX, frame + frameH - Math.round(16 * S));
        }

        drawThermalFooter(ctx, W, H - footerSpace + 6 * S);
        enforceTrue2Bit(ctx, W, H);
        a11yLabel = 'Print preview: ' + heading;
        mirrorThermalToPolaroidCard(thermalCanvas, creativeCanvas, creativeCard, state.templateHeading || 'a note');
      }
      thermalCanvas.setAttribute('aria-label', a11yLabel);
    }

    function mirrorThermalToPolaroidCard(thermalCanvas, creativeCanvas, creativeCard, label) {
      creativeCanvas.width = 384;
      creativeCanvas.height = 384;
      const cctx = creativeCanvas.getContext('2d');
      cctx.fillStyle = '#FFFFFF';
      cctx.fillRect(0, 0, 384, 384);
      const scale = Math.min(368 / thermalCanvas.width, 368 / thermalCanvas.height);
      const dw = thermalCanvas.width * scale;
      const dh = thermalCanvas.height * scale;
      cctx.drawImage(thermalCanvas, (384 - dw) / 2, (384 - dh) / 2, dw, dh);
      creativeCard.style.backgroundColor = '#FFF9C7';
      $('#creativePolaroidCaption').textContent = label;
    }

    /* =========================================================================
       7. DOODLE CANVAS INTERACTIONS
    ========================================================================= */
    const doodleCanvas = $('#doodleCanvas');
    // willReadFrequently: undo history and ink detection read pixels often
    const doodleCtx = doodleCanvas.getContext('2d', { willReadFrequently: true });
    let isDrawing = false;
    let lastPt = null;
    let activePointerId = null;

    function initDoodleCanvas() {
      doodleCtx.fillStyle = '#FFFFFF';
      doodleCtx.fillRect(0, 0, doodleCanvas.width, doodleCanvas.height);
      // Draw a charming tiny starter cat doodle so it isn't blank on first visit
      drawCuteStarterCat(doodleCtx, 180, 175, 1.15);
      pushDoodleHistory();
    }

    function drawCuteStarterCat(ctx, cx, cy, s) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.strokeStyle = '#151515';
      ctx.fillStyle = '#151515';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Head + ears
      ctx.beginPath();
      ctx.moveTo(-48, -10);
      ctx.lineTo(-42, -62);
      ctx.lineTo(-14, -36);
      ctx.lineTo(14, -36);
      ctx.lineTo(42, -62);
      ctx.lineTo(48, -10);
      ctx.quadraticCurveTo(50, 46, 0, 46);
      ctx.quadraticCurveTo(-50, 46, -48, -10);
      ctx.stroke();

      // Eyes
      ctx.beginPath();
      ctx.arc(-18, -2, 4.5, 0, Math.PI * 2);
      ctx.arc(18, -2, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Mouth
      ctx.beginPath();
      ctx.moveTo(-10, 12);
      ctx.quadraticCurveTo(-5, 20, 0, 12);
      ctx.quadraticCurveTo(5, 20, 10, 12);
      ctx.stroke();

      // Whiskers
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-66, 2); ctx.lineTo(-40, 6);
      ctx.moveTo(-66, 14); ctx.lineTo(-40, 14);
      ctx.moveTo(66, 2); ctx.lineTo(40, 6);
      ctx.moveTo(66, 14); ctx.lineTo(40, 14);
      ctx.stroke();
      ctx.restore();
    }

    // True if any pixel is darker than paper-white (eraser strokes don't count as ink)
    function canvasHasInk(imgData) {
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 16) {
        if (d[i] < 200) return true;
      }
      return false;
    }

    function pushDoodleHistory() {
      const snap = doodleCtx.getImageData(0, 0, doodleCanvas.width, doodleCanvas.height);
      state.doodleHistory.push(snap);
      while (state.doodleHistory.length > 20) state.doodleHistory.shift();
      state.doodleHasInk = canvasHasInk(snap);
      $('#doodleUndoBtn').disabled = state.doodleHistory.length <= 1;
    }

    function getCanvasPos(e) {
      const rect = doodleCanvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * doodleCanvas.width,
        y: ((e.clientY - rect.top) / rect.height) * doodleCanvas.height
      };
    }

    doodleCanvas.addEventListener('pointerdown', (e) => {
      // Ignore right/middle clicks and extra fingers while a stroke is in progress
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (isDrawing) return;
      e.preventDefault();
      isDrawing = true;
      activePointerId = e.pointerId;
      try { doodleCanvas.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
      lastPt = getCanvasPos(e);
      drawStroke(lastPt, lastPt);
    });

    doodleCanvas.addEventListener('pointermove', (e) => {
      if (!isDrawing || e.pointerId !== activePointerId) return;
      // Use coalesced events for smoother lines on fast mouse/stylus movement
      const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
      (events.length ? events : [e]).forEach((ev) => {
        const pt = getCanvasPos(ev);
        drawStroke(lastPt, pt);
        lastPt = pt;
      });
    });

    function finishStroke(e) {
      if (!isDrawing || (e && e.pointerId !== activePointerId)) return;
      isDrawing = false;
      lastPt = null;
      activePointerId = null;
      pushDoodleHistory();
      hideValidation();
      schedulePreview();
    }

    doodleCanvas.addEventListener('pointerup', finishStroke);
    doodleCanvas.addEventListener('pointercancel', finishStroke);
    doodleCanvas.addEventListener('lostpointercapture', finishStroke);
    // Stop long-press context menus on touch devices while drawing
    doodleCanvas.addEventListener('contextmenu', (e) => e.preventDefault());

    function drawStroke(from, to) {
      doodleCtx.save();
      doodleCtx.lineCap = 'round';
      doodleCtx.lineJoin = 'round';
      if (state.doodleTool === 'eraser') {
        doodleCtx.strokeStyle = '#FFFFFF';
        doodleCtx.lineWidth = 18;
      } else if (state.doodleTool === 'marker') {
        doodleCtx.strokeStyle = '#151515';
        doodleCtx.lineWidth = 10;
      } else if (state.doodleTool === 'stipple') {
        // Space dots evenly along the path so fast strokes don't leave gaps
        doodleCtx.fillStyle = '#151515';
        const dist = Math.hypot(to.x - from.x, to.y - from.y);
        const steps = Math.max(1, Math.floor(dist / 9));
        for (let i = 0; i <= steps; i++) {
          const t = steps === 0 ? 1 : i / steps;
          doodleCtx.beginPath();
          doodleCtx.arc(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t, 3, 0, Math.PI * 2);
          doodleCtx.fill();
        }
        doodleCtx.restore();
        return;
      } else {
        doodleCtx.strokeStyle = '#151515';
        doodleCtx.lineWidth = 3.5;
      }
      doodleCtx.beginPath();
      doodleCtx.moveTo(from.x, from.y);
      doodleCtx.lineTo(to.x, to.y);
      doodleCtx.stroke();
      doodleCtx.restore();
    }

    function stampOnDoodle(kind) {
      const rx = 70 + Math.random() * 220;
      const ry = 70 + Math.random() * 220;
      if (kind === 'cat') {
        drawCuteStarterCat(doodleCtx, rx, ry, 0.55);
      } else if (kind === 'paw') {
        doodleCtx.save();
        doodleCtx.fillStyle = '#151515';
        doodleCtx.beginPath();
        doodleCtx.ellipse(rx, ry + 8, 12, 9, 0, 0, Math.PI * 2);
        doodleCtx.fill();
        [[-12, -6], [-4, -12], [5, -12], [13, -6]].forEach(([dx, dy]) => {
          doodleCtx.beginPath();
          doodleCtx.arc(rx + dx, ry + dy, 4.2, 0, Math.PI * 2);
          doodleCtx.fill();
        });
        doodleCtx.restore();
      } else if (kind === 'star') {
        doodleCtx.save();
        doodleCtx.translate(rx, ry);
        doodleCtx.strokeStyle = '#151515';
        doodleCtx.lineWidth = 3;
        doodleCtx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? 18 : 7;
          const a = (i * Math.PI) / 4;
          if (i === 0) doodleCtx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else doodleCtx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        doodleCtx.closePath();
        doodleCtx.stroke();
        doodleCtx.restore();
      }
      pushDoodleHistory();
      hideValidation();
      schedulePreview();
    }

    /* =========================================================================
       8. STUDIO MODE SWITCHING & VALIDATION
    ========================================================================= */
    const VALID_MODES = ['photo', 'quote', 'poem', 'doodle', 'template'];

    function switchStudioMode(mode, surprise = false, focusTab = false) {
      if (!VALID_MODES.includes(mode)) mode = 'photo';
      const changed = state.studioMode !== mode;
      state.studioMode = mode;
      $('.studio-wrap').dataset.mode = mode;
      $$('.mode-tab').forEach((tab) => {
        const isActive = tab.dataset.mode === mode;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
        tab.setAttribute('tabindex', isActive ? '0' : '-1');
        if (isActive && focusTab) tab.focus();
      });
      $$('.mode-pane').forEach((pane) => {
        const show = pane.id === 'pane-' + mode;
        pane.style.display = show ? 'block' : 'none';
        pane.hidden = !show;
      });

      if (mode === 'template' && surprise) {
        pickRandomTemplate();
      }
      hideValidation();
      renderLivePreview();
      if (changed) feedPaper();
    }

    /** Rolls the preview out of the printer again. Transform only, and one at a time. */
    let feedAnim = null;
    function feedPaper() {
      if (prefersReducedMotion() || state.previewStyle !== 'thermal') return;
      if (feedAnim) feedAnim.cancel();
      feedAnim = $('#thermalPaperWrap').animate(
        [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }],
        { duration: 700, easing: 'steps(14, end)' }
      );
    }

    let invalidField = null;

    function showValidation(msg, field) {
      const box = $('#studioValidationBox');
      box.textContent = msg;
      box.classList.add('show');
      if (invalidField && invalidField !== field) invalidField.removeAttribute('aria-invalid');
      invalidField = field || null;
      if (field) {
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', 'studioValidationBox');
        field.focus({ preventScroll: false });
      }
    }

    function hideValidation() {
      $('#studioValidationBox').classList.remove('show');
      if (invalidField) {
        invalidField.removeAttribute('aria-invalid');
        invalidField.removeAttribute('aria-describedby');
        invalidField = null;
      }
    }

    const POEM_MAX_LINES = 12;
    const countPoemLines = (text) => String(text || '').replace(/\s+$/, '').split('\n').length;

    function validateCurrentCreation() {
      hideValidation();
      if (state.studioMode === 'photo') {
        if (!state.photoImg) {
          showValidation('Pick a photo first, or try one of the samples.', $('#photoDropzone'));
          return false;
        }
      } else if (state.studioMode === 'quote') {
        if (!state.quoteText.trim()) {
          showValidation('There’s nothing on the paper yet. Write something, or start with one of the ideas.', $('#quoteTextInput'));
          return false;
        }
      } else if (state.studioMode === 'poem') {
        if (!state.poemBody.trim()) {
          showValidation('Your poem needs at least one line.', $('#poemBodyInput'));
          return false;
        }
        if (countPoemLines(state.poemBody) > POEM_MAX_LINES) {
          showValidation('That’s more than 12 lines. Trim it a little so it fits on the paper.', $('#poemBodyInput'));
          return false;
        }
      } else if (state.studioMode === 'doodle') {
        if (!state.doodleHasInk) {
          showValidation('Draw something first, or stamp a cat.');
          $('[data-stamp-draw="cat"]').focus();
          return false;
        }
      } else if (state.studioMode === 'template') {
        if (!state.templateHeading.trim()) {
          showValidation('It needs a heading.', $('#templateHeadingInput'));
          return false;
        }
        if (!state.templateBody.trim()) {
          showValidation('It needs a message.', $('#templateBodyInput'));
          return false;
        }
      }
      return true;
    }

    /* =========================================================================
       10. SUBMISSION FLOW
    ========================================================================= */
    let activePreviewDataUrl = '';
    let statusPollTimer = null;
    let statusPollJobId = null;
    let isOpeningSubmit = false;
    let isSubmitting = false;

    function showSubmitStep(step) {
      $('#submitStepConfirm').style.display = step === 'confirm' ? 'block' : 'none';
      $('#submitStepLoading').style.display = step === 'loading' ? 'block' : 'none';
      $('#submitStepSuccess').style.display = step === 'success' ? 'block' : 'none';
    }

    async function openSubmissionFlow() {
      if (isOpeningSubmit || isSubmitting) return;
      if (!validateCurrentCreation()) return;

      const openBtn = $('#openSubmitBtn');
      const returnFocusEl = document.activeElement && document.activeElement !== document.body ? document.activeElement : openBtn;
      isOpeningSubmit = true;
      openBtn.disabled = true;
      openBtn.setAttribute('aria-busy', 'true');
      openBtn.textContent = 'One sec…';

      // Always render fresh thermal canvas before capturing
      renderLivePreview();
      const thermalCanvas = $('#thermalPreviewCanvas');
      // 2-bit artwork is exported as WebP (smaller, faster uploads to Render).
      // Browsers without canvas WebP encoding silently return PNG, which the backend also accepts.
      activePreviewDataUrl = thermalCanvas.toDataURL('image/webp', 0.92);

      showSubmitStep('confirm');
      $('#submitErrorBox').classList.remove('show');
      $('#confirmSendBtn').textContent = 'Send it';

      try {
        $('#confirmPreviewImg').src = activePreviewDataUrl;
      } finally {
        isOpeningSubmit = false;
        openBtn.disabled = false;
        openBtn.removeAttribute('aria-busy');
        openBtn.textContent = 'Looks good, print it';
      }

      $('#confirmPreviewImg').alt = 'Your print on ' + (state.paperWidthPx === 1200 ? '80' : '58') + ' mm paper';
      $('#confirmNapNotice').style.display = (opts.isNapping ? opts.isNapping() : false) ? 'block' : 'none';
      openModal($('#submitModal'), $('#submitNickname'), returnFocusEl);
    }

    // The backend answers in codes, people don't
    const STATUS_WORDS = {
      QUEUED: 'In line to print',
      PENDING: 'In line to print',
      PROCESSING: 'Printing now',
      PRINTING: 'Printing now',
      PRINTED: 'Printed!',
      COMPLETED: 'Printed!',
      DONE: 'Printed!',
      FAILED: 'Didn’t print yet',
      ERROR: 'Didn’t print yet'
    };
    function statusWords(status) {
      const raw = String(status || '').trim();
      const plain = raw.replace(/_/g, ' ').toLowerCase();
      return STATUS_WORDS[raw.toUpperCase()] || plain.charAt(0).toUpperCase() + plain.slice(1);
    }

    function stopStatusPolling() {
      clearTimeout(statusPollTimer);
      statusPollTimer = null;
      statusPollJobId = null;
    }

    // Keeps asking the backend how the print is doing while the dialog is open.
    // Stops when it's done, when the dialog closes, or after 30 tries.
    function startStatusPolling(jobId) {
      stopStatusPolling();
      statusPollJobId = jobId;
      let attempts = 0;
      const tick = async () => {
        if (statusPollJobId !== jobId) return;
        attempts += 1;
        try {
          const pollRes = await api.getPrintStatus(jobId);
          if (statusPollJobId !== jobId) return;
          $('#successJobStatus').textContent = statusWords(pollRes.status);
          if (pollRes.done || attempts >= 30) {
            stopStatusPolling();
            return;
          }
        } catch (err) {
          if (statusPollJobId !== jobId) return;
          $('#successJobStatus').textContent = 'Checking…';
          if (attempts >= 30) {
            stopStatusPolling();
            return;
          }
        }
        statusPollTimer = setTimeout(tick, 2000);
      };
      statusPollTimer = setTimeout(tick, 1800);
    }

    async function confirmAndSubmitPrint() {
      if (isSubmitting) return; // guard against double-click double submissions
      isSubmitting = true;
      $('#confirmSendBtn').disabled = true;
      $('#submitErrorBox').classList.remove('show');
      showSubmitStep('loading');
      $('#closeSubmitModal').focus();

      const titleMap = {
        photo: state.photoCaption.trim() || 'A photo',
        quote: 'A few words',
        poem: state.poemTitle.trim() || 'A tiny poem',
        doodle: state.doodleCaption.trim() || 'A doodle',
        template: state.templateHeading.trim() || 'A note'
      };

      try {
        const res = await api.submitPrint({
          mode: state.studioMode,
          title: titleMap[state.studioMode],
          caption: state.studioMode === 'photo' ? state.photoCaption.trim() : titleMap[state.studioMode],
          nickname: $('#submitNickname').value.replace(/\s+/g, ' ').trim(),
          country: $('#submitCountry').value.replace(/\s+/g, ' ').trim(),
          paperWidthPx: state.paperWidthPx,
          previewDataUrl: activePreviewDataUrl
        });

        showSubmitStep('success');
        $('#successJobId').textContent = res.jobId;
        $('#successJobStatus').textContent = statusWords(res.status);
        $('#successReceiptImg').src = activePreviewDataUrl;

        // Re-trigger paper slide animation
        const receiptBox = $('#slidingReceiptBox');
        receiptBox.style.animation = 'none';
        void receiptBox.offsetHeight; // force reflow
        receiptBox.style.animation = '';

        if ($('#submitModal').classList.contains('open')) {
          $('#submitModal .modal-card').scrollTop = 0; // keep the headline + paper animation in view
          $('#goToWallAfterSubmit').focus({ preventScroll: true });
        }

        if (opts.onSubmitted) opts.onSubmitted(res);
        startStatusPolling(res.jobId);
      } catch (err) {
        showSubmitStep('confirm');
        const errBox = $('#submitErrorBox');
        errBox.textContent = err.message;
        errBox.classList.add('show');
        $('#confirmSendBtn').textContent = 'Try again';
        if ($('#submitModal').classList.contains('open')) $('#confirmSendBtn').focus();
      } finally {
        isSubmitting = false;
        $('#confirmSendBtn').disabled = false;
      }
    }

    /* =========================================================================
       11. INITIALIZATION & EVENT WIRING
    ========================================================================= */
    // Token so a slow sample decode can't overwrite a photo the user picked afterwards
    let photoLoadToken = 0;
    const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
    const MAX_PHOTO_EDGE = 1600;

    // Downscale big camera photos once, so every slider tick doesn't redraw a 12MP image
    function toWorkingImage(img) {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(w, h));
      if (scale === 1) return img;
      const c = document.createElement('canvas');
      c.width = Math.round(w * scale);
      c.height = Math.round(h * scale);
      const cctx = c.getContext('2d');
      cctx.imageSmoothingQuality = 'high';
      cctx.drawImage(img, 0, 0, c.width, c.height);
      return c;
    }

    // Sample captions belong to the sample photos. Swap or clear them unless the visitor typed their own,
    // so nobody's own photo goes out captioned "afternoon sunbeam!".
    function setCaptionIfUntouched(caption) {
      if (state.photoCaption.trim() && !SAMPLE_PHOTOS.some((s) => s.caption === state.photoCaption)) return;
      state.photoCaption = caption;
      $('#photoCaptionInput').value = caption;
      updateCounters();
    }

    function loadSamplePhoto(index) {
      const token = ++photoLoadToken;
      setCaptionIfUntouched(SAMPLE_PHOTOS[index].caption);
      setPressed($$('.sample-thumb-btn'), $$('.sample-thumb-btn').find((btn) => Number(btn.dataset.sample) === index));
      const img = new Image();
      img.onload = () => {
        if (token !== photoLoadToken) return;
        state.photoImg = img;
        hideValidation();
        schedulePreview();
      };
      img.src = SAMPLE_PHOTOS[index].src;
    }

    function handleUploadedFile(file) {
      const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      if (!file || !allowed.includes(file.type)) {
        showValidation('That’s not a photo I can read. Try a JPG, PNG or WebP.', $('#photoDropzone'));
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        showValidation('That photo’s over 15 MB. A screenshot of it works fine.', $('#photoDropzone'));
        return;
      }
      const token = ++photoLoadToken;
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url); // free the blob as soon as it's decoded
        if (token !== photoLoadToken) return;
        state.photoImg = toWorkingImage(img);
        setPressed($$('.sample-thumb-btn'), null);
        setCaptionIfUntouched('');
        // A new photo starts with a fresh crop
        resetPhotoAdjustments(false);
        hideValidation();
        renderLivePreview();
        feedPaper();
        showToast('Nice photo.');
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        if (token !== photoLoadToken) return;
        showValidation('I couldn’t open that photo. Try another one, or a screenshot of it.', $('#photoDropzone'));
      };
      img.src = url;
    }

    function resetPhotoAdjustments(render = true) {
      state.photoRotate = 0;
      state.photoZoom = 100;
      state.photoPanX = 0;
      state.photoPanY = 0;
      state.photoContrast = 115;
      $('#photoZoom').value = '100';
      $('#photoPanX').value = '0';
      $('#photoPanY').value = '0';
      $('#photoContrast').value = '115';
      $('#photoZoomVal').textContent = '100%';
      $('#photoPanXVal').textContent = '0%';
      $('#photoPanYVal').textContent = '0%';
      $('#photoContrastVal').textContent = '115%';
      if (render) renderLivePreview();
    }

    function loadTemplateById(id) {
      const tpl = CREATIVE_TEMPLATES.find((t) => t.id === id) || CREATIVE_TEMPLATES[0];
      state.selectedTemplateId = tpl.id;
      state.templateHeading = tpl.heading;
      state.templateBody = tpl.body;
      state.templateSignoff = tpl.signoff;

      $('#templateHeadingInput').value = tpl.heading;
      $('#templateBodyInput').value = tpl.body;
      $('#templateSignoffInput').value = tpl.signoff;
      updateCounters();
      hideValidation();

      setPressed($$('.template-card-btn'), $$('.template-card-btn').find((btn) => btn.dataset.templateId === tpl.id));
      schedulePreview();
    }

    function pickRandomTemplate() {
      const others = CREATIVE_TEMPLATES.filter((t) => t.id !== state.selectedTemplateId);
      const picked = others[Math.floor(Math.random() * others.length)] || CREATIVE_TEMPLATES[0];
      loadTemplateById(picked.id);
      showToast('Got you “' + picked.name + '”');
    }

    function setCounter(id, len, max) {
      const el = $(id);
      el.textContent = len + ' / ' + max;
      el.classList.toggle('over', len >= max);
    }

    function updateCounters() {
      setCounter('#photoCaptionCount', $('#photoCaptionInput').value.length, 80);
      setCounter('#quoteCharCount', $('#quoteTextInput').value.length, 260);
      setCounter('#quoteAuthorCount', $('#quoteAuthorInput').value.length, 40);
      setCounter('#poemTitleCount', $('#poemTitleInput').value.length, 42);
      setCounter('#doodleCaptionCount', $('#doodleCaptionInput').value.length, 50);
      setCounter('#templateHeadingCount', $('#templateHeadingInput').value.length, 44);
      setCounter('#templateBodyCount', $('#templateBodyInput').value.length, 240);
      setCounter('#templateSignoffCount', $('#templateSignoffInput').value.length, 48);

      // Poem shows both limits so the 12-line rule isn't a surprise at submit time
      const poemVal = $('#poemBodyInput').value;
      const poemLines = poemVal.trim() ? countPoemLines(poemVal) : 0;
      const poemEl = $('#poemBodyCount');
      poemEl.textContent = poemLines + ' / ' + POEM_MAX_LINES + ' lines · ' + poemVal.length + ' / 320';
      poemEl.classList.toggle('over', poemLines > POEM_MAX_LINES || poemVal.length >= 320);
    }

    function populatePresets() {
      // Quote presets
      $('#quotePresets').innerHTML = QUOTE_PRESETS.map((q, idx) =>
        `<button type="button" class="chip" data-q-idx="${idx}" aria-pressed="false">${escapeHtml(q.label)}</button>`
      ).join('');
      $$('[data-q-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const q = QUOTE_PRESETS[Number(btn.dataset.qIdx)];
          state.quoteText = q.text;
          state.quoteAuthor = q.author;
          $('#quoteTextInput').value = q.text;
          $('#quoteAuthorInput').value = q.author;
          setPressed($$('[data-q-idx]'), btn);
          updateCounters();
          hideValidation();
          schedulePreview();
        });
      });

      // Poem presets
      $('#poemPresets').innerHTML = POEM_PRESETS.map((p, idx) =>
        `<button type="button" class="chip" data-p-idx="${idx}" aria-pressed="false">${escapeHtml(p.label)}</button>`
      ).join('');
      $$('[data-p-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = POEM_PRESETS[Number(btn.dataset.pIdx)];
          state.poemTitle = p.title;
          state.poemBody = p.body;
          $('#poemTitleInput').value = p.title;
          $('#poemBodyInput').value = p.body;
          setPressed($$('[data-p-idx]'), btn);
          updateCounters();
          hideValidation();
          schedulePreview();
        });
      });

      // Creative templates grid
      $('#templateGrid').innerHTML = CREATIVE_TEMPLATES.map((t) => `
        <button type="button" class="template-card-btn" data-template-id="${escapeHtml(t.id)}" aria-pressed="false">${escapeHtml(t.name)}</button>
      `).join('');
      $$('.template-card-btn').forEach((btn) => {
        btn.addEventListener('click', () => loadTemplateById(btn.dataset.templateId));
      });
    }

    // Bind a text field: update state, counters, clear stale validation, re-render once per frame
    function bindTextField(selector, key, onChange) {
      $(selector).addEventListener('input', (e) => {
        state[key] = e.target.value;
        updateCounters();
        if (invalidField === e.target) hideValidation();
        if (onChange) onChange();
        schedulePreview();
      });
    }

    // Wire a single-select toggle group (segmented controls, chips, swatches)
    function bindToggleGroup(selector, onSelect) {
      const buttons = $$(selector);
      buttons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
        btn.addEventListener('click', () => {
          setPressed(buttons, btn);
          onSelect(btn);
          schedulePreview();
        });
      });
    }


    function bindEvents() {
      // Studio mode tabs (WAI-ARIA tabs pattern: arrows, Home/End move + activate)
      const tabs = $$('.mode-tab');
      tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => switchStudioMode(tab.dataset.mode));
        tab.addEventListener('keydown', (e) => {
          let next = null;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
          else if (e.key === 'Home') next = tabs[0];
          else if (e.key === 'End') next = tabs[tabs.length - 1];
          if (next) {
            e.preventDefault();
            switchStudioMode(next.dataset.mode, false, true);
          }
        });
      });

      $('#surpriseStudioBtn').addEventListener('click', () => {
        switchStudioMode('template', true);
      });

      $('#jumpToPreviewBtn').addEventListener('click', () => {
        $('#livePreviewPanel').scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      });

      // Photo uploads & dropzone
      const dropzone = $('#photoDropzone');
      const fileInput = $('#photoFileInput');
      dropzone.addEventListener('click', () => fileInput.click());
      dropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          fileInput.click();
        }
      });
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
        dropzone.classList.add('dragover');
      });
      dropzone.addEventListener('dragleave', (e) => {
        // Ignore dragleave fired when moving over child elements
        if (!dropzone.contains(e.relatedTarget)) dropzone.classList.remove('dragover');
      });
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        const file = e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) handleUploadedFile(file);
      });
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) handleUploadedFile(file);
        e.target.value = ''; // allow re-selecting the same file
      });
      // Stop the browser from navigating away if a file is dropped outside the dropzone
      on(window, 'dragover', (e) => e.preventDefault());
      on(window, 'drop', (e) => {
        if (!dropzone.contains(e.target)) e.preventDefault();
      });

      $$('.sample-thumb-btn').forEach((btn) => {
        btn.addEventListener('click', () => loadSamplePhoto(Number(btn.dataset.sample)));
      });

      bindTextField('#photoCaptionInput', 'photoCaption');

      bindToggleGroup('#frameColorSwatches .swatch-btn', (btn) => {
        state.photoFrameColor = btn.dataset.color;
      });

      $('#rotateLeftBtn').addEventListener('click', () => {
        state.photoRotate = (state.photoRotate - 90 + 360) % 360;
        schedulePreview();
      });
      $('#rotateRightBtn').addEventListener('click', () => {
        state.photoRotate = (state.photoRotate + 90) % 360;
        schedulePreview();
      });
      $('#resetPhotoBtn').addEventListener('click', () => {
        resetPhotoAdjustments(true);
        showToast('Back to how it was.');
      });

      [['#photoZoom', 'photoZoom', '#photoZoomVal'],
       ['#photoContrast', 'photoContrast', '#photoContrastVal'],
       ['#photoPanX', 'photoPanX', '#photoPanXVal'],
       ['#photoPanY', 'photoPanY', '#photoPanYVal']].forEach(([sel, key, out]) => {
        $(sel).addEventListener('input', (e) => {
          state[key] = Number(e.target.value);
          $(out).textContent = state[key] + '%';
          schedulePreview();
        });
      });

      bindToggleGroup('#ditherModeGroup button', (btn) => {
        state.ditherMode = btn.dataset.dither;
      });

      // Quote controls
      bindTextField('#quoteTextInput', 'quoteText', () => {
        setPressed($$('[data-q-idx]'), null);
        // A starter's sign-off shouldn't end up under someone's own words
        if (QUOTE_PRESETS.some((q) => q.author === state.quoteAuthor)) {
          state.quoteAuthor = '';
          $('#quoteAuthorInput').value = '';
          updateCounters();
        }
      });
      bindTextField('#quoteAuthorInput', 'quoteAuthor');
      $('#quoteFontSelect').addEventListener('change', (e) => {
        state.quoteFont = e.target.value;
        schedulePreview();
      });
      bindToggleGroup('#quoteAlignGroup button', (btn) => {
        state.quoteAlign = btn.dataset.align;
      });
      bindToggleGroup('#quoteStampGroup button', (btn) => {
        state.quoteStamp = btn.dataset.stamp;
      });

      // Poem controls
      bindTextField('#poemTitleInput', 'poemTitle', () => setPressed($$('[data-p-idx]'), null));
      bindTextField('#poemBodyInput', 'poemBody', () => setPressed($$('[data-p-idx]'), null));
      bindToggleGroup('#poemOrnamentGroup button', (btn) => {
        state.poemOrnament = btn.dataset.ornament;
      });

      // Doodle controls
      const toolButtons = $$('[data-tool]');
      toolButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.tool === state.doodleTool));
        btn.addEventListener('click', () => {
          state.doodleTool = btn.dataset.tool;
          setPressed(toolButtons, btn);
        });
      });
      $$('[data-stamp-draw]').forEach((btn) => {
        btn.addEventListener('click', () => stampOnDoodle(btn.dataset.stampDraw));
      });
      $('#doodleUndoBtn').addEventListener('click', () => {
        if (state.doodleHistory.length > 1) {
          state.doodleHistory.pop();
          const prev = state.doodleHistory[state.doodleHistory.length - 1];
          doodleCtx.putImageData(prev, 0, 0);
          state.doodleHasInk = canvasHasInk(prev);
          $('#doodleUndoBtn').disabled = state.doodleHistory.length <= 1;
          schedulePreview();
        }
      });
      $('#doodleClearBtn').addEventListener('click', () => {
        if (!state.doodleHasInk) return;
        doodleCtx.fillStyle = '#FFFFFF';
        doodleCtx.fillRect(0, 0, doodleCanvas.width, doodleCanvas.height);
        pushDoodleHistory();
        schedulePreview();
        showToast('Cleared. Undo brings it back.');
      });
      bindTextField('#doodleCaptionInput', 'doodleCaption');

      // Template controls
      $('#randomTemplateBtn').addEventListener('click', pickRandomTemplate);
      bindTextField('#templateHeadingInput', 'templateHeading');
      bindTextField('#templateBodyInput', 'templateBody');
      bindTextField('#templateSignoffInput', 'templateSignoff');

      // Preview toggles
      bindToggleGroup('#previewStyleToggle button', (btn) => {
        state.previewStyle = btn.dataset.preview;
      });
      bindToggleGroup('#paperWidthToggle button', (btn) => {
        state.paperWidthPx = Number(btn.dataset.width);
      });

      // Submission modal triggers
      $('#openSubmitBtn').addEventListener('click', openSubmissionFlow);
      $('#closeSubmitModal').addEventListener('click', () => closeModal($('#submitModal')));
      $('#cancelSubmitBtn').addEventListener('click', () => closeModal($('#submitModal')));
      $('#confirmSendBtn').addEventListener('click', confirmAndSubmitPrint);
      ['#submitNickname', '#submitCountry'].forEach((sel) => {
        $(sel).addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            confirmAndSubmitPrint();
          }
        });
      });

      $('#goToWallAfterSubmit').addEventListener('click', () => {
        closeModal($('#submitModal'), false);
        if (opts.goToWall) opts.goToWall();
      });
      $('#makeAnotherBtn').addEventListener('click', () => {
        closeModal($('#submitModal'));
        showToast('Fresh paper’s in.');
      });

      // Close modals on backdrop click or Escape
      ['submitModal'].forEach((id) => {
        const modal = $('#' + id);
        modal.addEventListener('click', (e) => {
          if (e.target === modal) closeModal(modal);
        });
      });
      on(document, 'keydown', (e) => {
        trapFocus(e);
        if (e.key !== 'Escape') return;
        // Close only the top-most layer, then return focus to its trigger
        if (activeModal) {
          closeModal(activeModal);
        }
      });

    }



    populatePresets();
    loadTemplateById('little-reminder');
    initDoodleCanvas();
    bindEvents();
    updateCounters();
    loadSamplePhoto(0);
    if (opts.initialText) {
      state.quoteText = opts.initialText;
      state.quoteAuthor = '';
      $('#quoteTextInput').value = opts.initialText;
      $('#quoteAuthorInput').value = '';
      updateCounters();
    }
    if ((opts.initialMode && opts.initialMode !== 'photo') || opts.surprise) {
      switchStudioMode(opts.initialMode || 'template', !!opts.surprise);
    } else {
      feedPaper();
    }

    // Canvas text falls back silently when a web font isn't loaded yet, and only the canvas uses
    // some of these. Ask for them by name, then draw again.
    if (document.fonts && document.fonts.load) {
      Promise.all(['700 20px "Caveat"', '700 20px "Space Grotesk"', '500 20px "JetBrains Mono"', '700 20px "JetBrains Mono"'].map((f) => document.fonts.load(f)))
        .then(() => { if (!destroyed) renderLivePreview(); })
        .catch(() => {});
    }

    // On phones the preview sits below the editor. Hide the shortcut once it's in view.
    const jumpBtn = $('#jumpToPreviewBtn');
    const previewIo = new IntersectionObserver(([e]) => jumpBtn.classList.toggle('is-away', e.isIntersecting || e.boundingClientRect.top < 0), { threshold: 0.12 });
    previewIo.observe($('#livePreviewPanel'));
    cleanups.push(() => previewIo.disconnect());

    const destroy = () => {
      destroyed = true;
      if (previewFrame) cancelAnimationFrame(previewFrame);
      cleanups.forEach((fn) => fn());
      try { stopStatusPolling(); } catch (_) {}
      const modal = document.getElementById('submitModal');
      if (modal && modal.classList.contains('open')) closeModal(modal, false);
      document.body.classList.remove('modal-open');
    };

    return {
      destroy,
      switchMode: (mode, surprise = false) => switchStudioMode(mode, surprise)
    };
}
