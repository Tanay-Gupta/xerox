/**
 * Plain HTML for the print studio and its send dialog. studio-engine.js binds to it by id,
 * so if you rename an id here, rename it there too.
 */
import { ICONS, calicoSvg, catPrinterSvg } from '@/lib/art';

const tab = (mode, label, active) =>
  `<button class="mode-tab${active ? ' active' : ''}" role="tab" aria-selected="${!!active}" data-mode="${mode}" id="tab-${mode}" aria-controls="pane-${mode}" tabindex="${active ? 0 : -1}">${ICONS[mode]}<span>${label}</span></button>`;

const label = (forId, text, counterId) =>
  `<label class="field-label" for="${forId}"><span>${text}</span>${counterId ? `<span class="field-counter" id="${counterId}"></span>` : ''}</label>`;

const slider = (id, text, min, max, value) => `
  <div>
    <label class="field-label" for="${id}"><span>${text}</span><span class="field-counter" id="${id}Val">${value}%</span></label>
    <input type="range" id="${id}" class="range" min="${min}" max="${max}" value="${value}" />
  </div>`;

const sample = (i, src, name, alt) => `
  <button type="button" class="sample-thumb-btn${i === 0 ? ' active' : ''}" data-sample="${i}" aria-label="${alt}">
    <img src="/samples/${src}" alt="" width="600" height="600" /><span>${name}</span>
  </button>`;

const swatch = (color, name, active) =>
  `<button type="button" class="swatch-btn${active ? ' active' : ''}" data-color="${color}" style="background:${color}" aria-label="${name} frame"></button>`;

export const STUDIO_HTML = `
<div class="studio-wrap" data-mode="photo">
  <div class="container">
    <div class="studio-header">
      <div>
        <h1 class="page-title" tabindex="-1">Make a print</h1>
        <p class="lede">The preview is exactly what comes out of the printer.</p>
      </div>
      <button type="button" class="btn" id="surpriseStudioBtn">${ICONS.dice} Surprise me</button>
    </div>

    <div class="mode-tabs" role="tablist" aria-label="What to print">
      ${tab('photo', 'Photo', true)}
      ${tab('quote', 'Words')}
      ${tab('poem', 'Poem')}
      ${tab('doodle', 'Doodle')}
      ${tab('template', 'Templates')}
    </div>

    <div class="studio-grid">
      <div class="editor-panel">

        <div class="mode-pane" id="pane-photo" role="tabpanel" aria-labelledby="tab-photo">
          <div class="field-group">
            <div class="dropzone" id="photoDropzone" tabindex="0" role="button" aria-label="Choose a photo" aria-describedby="dropzoneHint">
              <input type="file" id="photoFileInput" accept="image/jpeg,image/png,image/webp,image/gif" style="display:none" tabindex="-1" aria-hidden="true" />
              <span class="dropzone-icon">${ICONS.upload}</span>
              <strong>Drop a photo here, or tap to choose one</strong>
              <span id="dropzoneHint">JPG, PNG or WebP, up to 15 MB. It stays on your device until you hit send.</span>
            </div>
          </div>

          <div class="field-group">
            <div class="field-label"><span>Or try one of these</span></div>
            <div class="sample-thumbs" role="group" aria-label="Sample photos">
              ${sample(0, 'sunny-cat.jpg', 'Sleepy cat', 'Use the photo of a cat asleep on a windowsill')}
              ${sample(1, 'cafe-table.jpg', 'Coffee', 'Use the photo of a coffee and a croissant')}
              ${sample(2, 'brick-bike.jpg', 'Bicycle', 'Use the photo of a bicycle by a brick wall')}
            </div>
          </div>

          <div class="field-group">
            ${label('photoCaptionInput', 'Caption', 'photoCaptionCount')}
            <input type="text" id="photoCaptionInput" class="input" maxlength="80" value="afternoon sunbeam!" placeholder="A few words under the photo, if you like" />
          </div>

          <details class="advanced-disclosure">
            <summary>Crop, rotate and contrast<i aria-hidden="true"></i></summary>
            <div class="advanced-disclosure-body">
              <div class="slider-grid">
                ${slider('photoZoom', 'Zoom', 100, 220, 100)}
                ${slider('photoContrast', 'Contrast', 60, 180, 115)}
                ${slider('photoPanX', 'Left and right', -50, 50, 0)}
                ${slider('photoPanY', 'Up and down', -50, 50, 0)}
              </div>
              <div class="tune-row">
                <div class="segmented" id="ditherModeGroup" role="group" aria-label="Dot style">
                  <button type="button" class="active" data-dither="floyd">Fine dots</button>
                  <button type="button" data-dither="atkinson">Soft dots</button>
                  <button type="button" data-dither="threshold">No dots</button>
                </div>
                <div class="tune-actions">
                  <button type="button" class="btn btn-icon btn-sm" id="rotateLeftBtn" aria-label="Rotate left">${ICONS.rotateLeft}</button>
                  <button type="button" class="btn btn-icon btn-sm" id="rotateRightBtn" aria-label="Rotate right">${ICONS.rotateRight}</button>
                  <button type="button" class="btn btn-sm" id="resetPhotoBtn">Reset</button>
                </div>
              </div>
            </div>
          </details>
        </div>

        <div class="mode-pane" id="pane-quote" role="tabpanel" aria-labelledby="tab-quote" style="display:none" hidden>
          <div class="field-group">
            ${label('quoteTextInput', 'What do you want to say?', 'quoteCharCount')}
            <textarea id="quoteTextInput" class="input" maxlength="260" rows="4" placeholder="A thought, a secret, a hello…">Drink some water, stretch your shoulders, and pet the next cat you see.</textarea>
          </div>
          <div class="field-group">
            <div class="field-label"><span>Stuck? Start with one of these</span></div>
            <div class="preset-chips" id="quotePresets" role="group" aria-label="Starter messages"></div>
          </div>
          <div class="field-group">
            ${label('quoteAuthorInput', 'Sign it (optional)', 'quoteAuthorCount')}
            <input type="text" id="quoteAuthorInput" class="input" maxlength="40" value="— a friendly stranger" placeholder="someone in Lisbon" />
          </div>
          <div class="field-row">
            <div class="field-group">
              <label class="field-label" for="quoteFontSelect"><span>Lettering</span></label>
              <select id="quoteFontSelect" class="input">
                <option value="mono">Typewriter</option>
                <option value="serif">Book</option>
                <option value="bold">Bold</option>
                <option value="hand">Handwriting</option>
              </select>
            </div>
            <div class="field-group">
              <div class="field-label"><span>Line it up</span></div>
              <div class="segmented" id="quoteAlignGroup" role="group" aria-label="Text alignment">
                <button type="button" data-align="left">Left</button>
                <button type="button" class="active" data-align="center">Middle</button>
                <button type="button" data-align="right">Right</button>
              </div>
            </div>
          </div>
          <div class="field-group">
            <div class="field-label"><span>Top of the paper</span></div>
            <div class="preset-chips" id="quoteStampGroup" role="group" aria-label="Header style">
              <button type="button" class="chip active" data-stamp="receipt">Receipt</button>
              <button type="button" class="chip" data-stamp="stars">Stars</button>
              <button type="button" class="chip" data-stamp="paws">Paw note</button>
              <button type="button" class="chip" data-stamp="none">Nothing</button>
            </div>
          </div>
        </div>

        <div class="mode-pane" id="pane-poem" role="tabpanel" aria-labelledby="tab-poem" style="display:none" hidden>
          <div class="field-group">
            ${label('poemTitleInput', 'Title', 'poemTitleCount')}
            <input type="text" id="poemTitleInput" class="input" maxlength="42" value="Small Receipt for Today" placeholder="It can be about anything" />
          </div>
          <div class="field-group">
            <label class="field-label" for="poemBodyInput"><span>Your poem</span><span class="field-counter" id="poemBodyCount" aria-live="polite"></span></label>
            <textarea id="poemBodyInput" class="input" rows="7" maxlength="320" placeholder="Up to 12 short lines">A warm mug on the desk,
a cloud shaped like a loaf,
one small cat asleep on the rug—
nothing urgent,
everything enough.</textarea>
          </div>
          <div class="field-group">
            <div class="field-label"><span>Or borrow one</span></div>
            <div class="preset-chips" id="poemPresets" role="group" aria-label="Sample poems"></div>
          </div>
          <div class="field-group">
            <div class="field-label"><span>Under the title</span></div>
            <div class="preset-chips" id="poemOrnamentGroup" role="group" aria-label="Ornament">
              <button type="button" class="chip active" data-ornament="whiskers" aria-label="Cat face">=^._.^=</button>
              <button type="button" class="chip" data-ornament="flowers" aria-label="Flowers">✿ · ✿ · ✿</button>
              <button type="button" class="chip" data-ornament="minimal" aria-label="Plain line">────────</button>
            </div>
          </div>
        </div>

        <div class="mode-pane" id="pane-doodle" role="tabpanel" aria-labelledby="tab-doodle" style="display:none" hidden>
          <div class="doodle-toolbar" role="toolbar" aria-label="Drawing tools">
            <div class="segmented" role="group" aria-label="Pen">
              <button type="button" class="active" data-tool="pen">Pen</button>
              <button type="button" data-tool="marker">Marker</button>
              <button type="button" data-tool="stipple">Dots</button>
              <button type="button" data-tool="eraser">Eraser</button>
            </div>
            <div class="tune-actions">
              <button type="button" class="btn btn-sm" id="doodleUndoBtn">Undo</button>
              <button type="button" class="btn btn-sm" id="doodleClearBtn">Clear</button>
            </div>
          </div>
          <div class="doodle-stage">
            <canvas id="doodleCanvas" width="360" height="360" role="img" aria-label="Drawing area" aria-describedby="doodleHelp"></canvas>
          </div>
          <div class="field-group">
            <div class="field-label"><span>Stamps</span></div>
            <div class="preset-chips" role="group" aria-label="Stamps">
              <button type="button" class="chip" data-stamp-draw="cat">Cat</button>
              <button type="button" class="chip" data-stamp-draw="paw">Paw</button>
              <button type="button" class="chip" data-stamp-draw="star">Star</button>
            </div>
            <p class="field-help" id="doodleHelp">Draw with your mouse, pen or finger. Stamps work from the keyboard too.</p>
          </div>
          <div class="field-group">
            ${label('doodleCaptionInput', 'Give it a name', 'doodleCaptionCount')}
            <input type="text" id="doodleCaptionInput" class="input" maxlength="50" value="little studio cat" placeholder="my lunch, a portrait" />
          </div>
        </div>

        <div class="mode-pane" id="pane-template" role="tabpanel" aria-labelledby="tab-template" style="display:none" hidden>
          <div class="field-group">
            <div class="field-label">
              <span>Pick one and make it yours</span>
              <button type="button" class="btn btn-sm" id="randomTemplateBtn">${ICONS.dice} Shuffle</button>
            </div>
            <div class="template-grid" id="templateGrid" role="group" aria-label="Templates"></div>
          </div>
          <div class="field-group">
            ${label('templateHeadingInput', 'Heading', 'templateHeadingCount')}
            <input type="text" id="templateHeadingInput" class="input" maxlength="44" />
          </div>
          <div class="field-group">
            ${label('templateBodyInput', 'Message', 'templateBodyCount')}
            <textarea id="templateBodyInput" class="input" maxlength="240" rows="4"></textarea>
          </div>
          <div class="field-group">
            ${label('templateSignoffInput', 'Last line', 'templateSignoffCount')}
            <input type="text" id="templateSignoffInput" class="input" maxlength="48" />
          </div>
        </div>
      </div>

      <aside class="preview-panel" id="livePreviewPanel" aria-label="Print preview">
        <div class="preview-inner">
        <div class="preview-controls-bar">
          <div class="segmented" id="previewStyleToggle" role="group" aria-label="Preview">
            <button type="button" class="active" data-preview="thermal">On paper</button>
            <button type="button" data-preview="polaroid">In colour</button>
          </div>
          <div class="segmented" id="paperWidthToggle" role="group" aria-label="Paper width">
            <button type="button" class="active" data-width="800">58 mm</button>
            <button type="button" data-width="1200">80 mm</button>
          </div>
        </div>

        <div class="paper-stage">
          <div class="paper-feed">
            <div class="thermal-paper-wrap" id="thermalPaperWrap">
              <canvas id="thermalPreviewCanvas" width="800" height="1040" role="img" aria-label="Print preview"></canvas>
            </div>
          </div>
          <div class="stage-printer">${catPrinterSvg('studio', 204)}</div>

          <div class="creative-polaroid-card" id="creativePolaroidCard" style="display:none">
            <canvas id="creativePreviewCanvas" width="384" height="384" role="img" aria-label="Colour preview"></canvas>
            <div class="polaroid-caption" id="creativePolaroidCaption"></div>
          </div>
          <div class="frame-picker" id="framePicker" hidden>
            <div class="swatch-row" id="frameColorSwatches" role="group" aria-label="Frame colour">
              ${swatch('#FFFFFF', 'White', true)}${swatch('#FFF9C7', 'Yellow')}${swatch('#C9F04B', 'Lime')}${swatch('#EF8CDE', 'Pink')}${swatch('#61A9F5', 'Blue')}${swatch('#FFB644', 'Orange')}
            </div>
            <p>Colour is only for fun here. The real print is black and white.</p>
          </div>
        </div>

        <div class="validation-box" id="studioValidationBox" role="alert"></div>
        <button type="button" class="btn btn-coral btn-lg btn-block" id="openSubmitBtn">Looks good, print it</button>
        </div>
      </aside>
    </div>
  </div>

  <button type="button" class="btn btn-ink preview-jump" id="jumpToPreviewBtn">See your print</button>
</div>`;

export const SUBMIT_MODAL_HTML = `
<div class="modal-backdrop" id="submitModal" role="dialog" aria-modal="true" aria-labelledby="submitModalTitle">
  <div class="modal-card">
    <button type="button" class="btn btn-icon btn-sm modal-close" id="closeSubmitModal" aria-label="Close">${ICONS.close}</button>

    <div id="submitStepConfirm">
      <h2 id="submitModalTitle">This is what I’ll print</h2>
      <div class="confirm-paper"><img id="confirmPreviewImg" alt="Your print" /></div>
      <div class="nap-notice" id="confirmNapNotice" style="display:none">
        The printer’s asleep right now. Your print will wait in line and come out when it wakes up.
      </div>
      <div class="field-row">
        <div class="field-group">
          <label class="field-label" for="submitNickname"><span>Your name (optional)</span></label>
          <input type="text" id="submitNickname" class="input" maxlength="28" placeholder="Mochi" autocomplete="nickname" />
        </div>
        <div class="field-group">
          <label class="field-label" for="submitCountry"><span>Where from (optional)</span></label>
          <input type="text" id="submitCountry" class="input" maxlength="28" placeholder="Kyoto" />
        </div>
      </div>
      <p class="field-help">Everyone can see the wall, so keep private things private.</p>
      <div class="validation-box" id="submitErrorBox" role="alert"></div>
      <div class="modal-actions">
        <button type="button" class="btn" id="cancelSubmitBtn">Keep editing</button>
        <button type="button" class="btn btn-lime" id="confirmSendBtn">Send it</button>
      </div>
    </div>

    <div id="submitStepLoading" class="send-step" style="display:none" role="status" aria-live="polite">
      <div class="send-cat">${calicoSvg('send')}</div>
      <h2>Sending it over…</h2>
      <p>If the server was asleep this can take a few seconds.</p>
    </div>

    <div id="submitStepSuccess" class="send-step" style="display:none" aria-live="polite">
      <div class="done-stage">
        <div class="done-feed"><div class="done-paper" id="slidingReceiptBox"><img id="successReceiptImg" alt="Your print" /></div></div>
        ${catPrinterSvg('done')}
      </div>
      <h2>Got it, thank you!</h2>
      <p>It’s on the online wall already. The paper copy is next.</p>
      <p class="job-line"><span id="successJobId"></span><b id="successJobStatus" aria-live="polite"></b></p>
      <div class="modal-actions">
        <button type="button" class="btn" id="makeAnotherBtn">Make another</button>
        <button type="button" class="btn btn-lime" id="goToWallAfterSubmit">See it on the wall</button>
      </div>
    </div>
  </div>
</div>`;
