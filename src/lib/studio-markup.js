/**
 * Plain HTML for the print studio and its send dialog. studio-engine.js binds to it by id,
 * so if you rename an id here, rename it there too.
 */
import { ICONS, catHtml } from '@/lib/art';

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
  <button type="button" class="sample-thumb-btn" data-sample="${i}" aria-label="${alt}">
    <img src="/samples/${src}" alt="" width="600" height="600" /><span>${name}</span>
  </button>`;

const tool = (id, name) => `<button type="button" data-tool="${id}">${ICONS[id]}<span>${name}</span></button>`;

const stampAct = (id, name, icon) =>
  `<button type="button" class="btn btn-icon btn-sm" data-act="${id}" aria-label="${name}" title="${name}" disabled>${ICONS[icon]}</button>`;

const swatch = (color, name, active) =>
  `<button type="button" class="swatch-btn${active ? ' active' : ''}" data-color="${color}" style="background:${color}" aria-label="${name} frame"></button>`;

export const STUDIO_HTML = `
<div class="studio-wrap" data-mode="photo">
  <div class="container">
    <div class="studio-header">
      <div>
        <h1 class="page-title" tabindex="-1">Make a print</h1>
        <p class="lede">What you see is what the cat prints.</p>
      </div>
      <button type="button" class="btn" id="surpriseStudioBtn" aria-label="Surprise me">${ICONS.dice}<span>Surprise me</span></button>
    </div>

    <div class="mode-tabs" role="tablist" aria-label="What to print">
      ${tab('photo', 'Photo', true)}
      ${tab('quote', 'Words')}
      ${tab('poem', 'Poem')}
      ${tab('doodle', 'Doodle')}
      ${tab('template', 'Cards')}
    </div>

    <div class="studio-grid">
      <div class="editor-panel">

        <div class="mode-pane" id="pane-photo" role="tabpanel" aria-labelledby="tab-photo">
          <div class="field-group">
            <div class="dropzone" id="photoDropzone" tabindex="0" role="button" aria-label="Choose a photo" aria-describedby="dropzoneHint">
              <input type="file" id="photoFileInput" accept="image/jpeg,image/png,image/webp,image/gif" style="display:none" tabindex="-1" aria-hidden="true" />
              <img class="dropzone-photo" id="dropzonePhoto" alt="" hidden />
              <span class="dropzone-fan" aria-hidden="true">
                <img src="/samples/cafe-table.jpg" alt="" width="600" height="600" /><img src="/samples/brick-bike.jpg" alt="" width="600" height="600" /><i>${ICONS.photo}</i>
              </span>
              <span class="btn btn-primary btn-lg dropzone-btn">${ICONS.upload}<b id="dropzoneLabel">Choose a photo</b></span>
              <span id="dropzoneHint"><span class="if-mouse">Or drop one here. </span>Nothing is shared until you send it.</span>
            </div>
          </div>

          <div class="field-group">
            <div class="field-label"><span>Just looking? Try one of these</span></div>
            <div class="sample-thumbs" role="group" aria-label="Sample photos">
              ${sample(0, 'sunny-cat.jpg', 'Sleepy cat', 'Use the photo of a cat asleep on a windowsill')}
              ${sample(1, 'cafe-table.jpg', 'Coffee', 'Use the photo of a coffee and a croissant')}
              ${sample(2, 'brick-bike.jpg', 'Bicycle', 'Use the photo of a bicycle by a brick wall')}
            </div>
          </div>

          <div class="field-group">
            ${label('photoCaptionInput', 'Caption', 'photoCaptionCount')}
            <input type="text" id="photoCaptionInput" class="input" maxlength="80" placeholder="A few words under the photo, if you like" />
          </div>

          <details class="advanced-disclosure">
            <summary>Adjust the photo<i aria-hidden="true"></i></summary>
            <div class="advanced-disclosure-body">
              <div class="slider-grid">
                ${slider('photoZoom', 'Zoom', 100, 220, 100)}
                ${slider('photoContrast', 'Contrast', 60, 180, 115)}
                ${slider('photoPanX', 'Move sideways', -50, 50, 0)}
                ${slider('photoPanY', 'Move up or down', -50, 50, 0)}
              </div>
              <div class="tune-row">
                <div class="segmented" id="ditherModeGroup" role="group" aria-label="Look">
                  <button type="button" class="active" data-dither="floyd">Detailed</button>
                  <button type="button" data-dither="atkinson">Soft</button>
                  <button type="button" data-dither="threshold">Bold</button>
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
            <input type="text" id="quoteAuthorInput" class="input" maxlength="40" value="a friendly stranger" placeholder="someone in Lisbon" />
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
one small cat asleep on the rug,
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
              <button type="button" class="chip" data-ornament="minimal" aria-label="Three dots">·  ·  ·</button>
            </div>
          </div>
        </div>

        <div class="mode-pane" id="pane-doodle" role="tabpanel" aria-labelledby="tab-doodle" style="display:none" hidden>
          <div class="doodle-top">
            <div class="segmented" role="group" aria-label="What to do on the paper">
              <button type="button" data-doing="draw">${ICONS.doodle}Draw</button>
              <button type="button" data-doing="stamp">${ICONS.stamp}Stamps</button>
            </div>
            <div class="tune-actions">
              <button type="button" class="btn btn-icon btn-sm" id="doodleUndoBtn" aria-label="Undo">${ICONS.undo}</button>
              <button type="button" class="btn btn-icon btn-sm" id="doodleRedoBtn" aria-label="Redo">${ICONS.redo}</button>
              <button type="button" class="btn btn-sm" id="doodleClearBtn">Clear</button>
            </div>
          </div>
          <div class="doodle-desk">
            <div class="doodle-stage">
              <div class="doodle-paper">
                <canvas id="doodleCanvas" width="720" height="720" tabindex="0" role="img" aria-label="Your drawing" aria-describedby="doodleHelpDraw doodleHelpStamp"></canvas>
                <i class="stamp-frame" id="stampFrame" hidden></i>
                <i class="stamp-grip" id="stampGrip" hidden>${ICONS.rotateRight}</i>
              </div>
            </div>
            <div class="doodle-panel for-draw">
              <div class="tool-row" role="group" aria-label="Pens">
                ${tool('pen', 'Pen')}${tool('brush', 'Brush')}${tool('shade', 'Shade')}${tool('dots', 'Dots')}${tool('eraser', 'Eraser')}
              </div>
              <div class="weight-row" role="group" aria-label="Thickness">
                <button type="button" data-weight="0" aria-label="Thin"><i></i></button>
                <button type="button" data-weight="1" aria-label="Medium"><i></i></button>
                <button type="button" data-weight="2" aria-label="Thick"><i></i></button>
              </div>
              <p class="field-help" id="doodleHelpDraw">Draw with your finger, a pen or the mouse.</p>
            </div>
            <div class="doodle-panel for-stamp">
              <div class="act-row" role="group" aria-label="Change the picked stamp">
                ${stampAct('smaller', 'Smaller', 'minus')}${stampAct('bigger', 'Bigger', 'plus')}${stampAct('turn', 'Turn', 'rotateRight')}${stampAct('flip', 'Flip', 'flip')}${stampAct('remove', 'Remove', 'trash')}
              </div>
              <div class="stamp-tray" id="stampTray" role="group" aria-label="Stamps"></div>
              <p class="field-help" id="doodleHelpStamp">Drag a stamp anywhere you like. Pull its corner to resize or turn it. Tap an empty spot to stamp another.</p>
            </div>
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
            <div class="template-grid" id="templateGrid" role="group" aria-label="Cards"></div>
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
          <div class="segmented" id="paperWidthToggle" role="group" aria-label="Paper size">
            <button type="button" class="active" data-width="800">Small</button>
            <button type="button" data-width="1200">Wide</button>
          </div>
        </div>

        <div class="paper-stage">
          <span class="example-tag" id="exampleTag">Just an example</span>
          <div class="paper-feed">
            <div class="thermal-paper-wrap" id="thermalPaperWrap">
              <canvas id="thermalPreviewCanvas" width="800" height="1040" role="img" aria-label="Print preview"></canvas>
            </div>
          </div>
          <div class="stage-printer">${catHtml({ eager: true })}</div>

          <div class="creative-polaroid-card" id="creativePolaroidCard" style="display:none">
            <canvas id="creativePreviewCanvas" width="384" height="384" role="img" aria-label="Colour preview"></canvas>
            <div class="polaroid-caption" id="creativePolaroidCaption"></div>
          </div>
          <div class="frame-picker" id="framePicker" hidden>
            <div class="swatch-row" id="frameColorSwatches" role="group" aria-label="Frame colour">
              ${swatch('#FFFFFF', 'White', true)}${swatch('#F4E8D6', 'Cream')}${swatch('#F2C4A9', 'Peach')}${swatch('#D8DCCB', 'Sage')}${swatch('#CFD6DE', 'Mist')}${swatch('#2B2725', 'Black')}
            </div>
            <p>Colour is just for fun. The real print is black and white.</p>
          </div>
        </div>

        <div class="validation-box" id="studioValidationBox" role="alert"></div>
        <button type="button" class="btn btn-primary btn-lg btn-block" id="openSubmitBtn">Send it to my wall</button>
        </div>
      </aside>
    </div>
  </div>

  <button type="button" class="btn btn-primary preview-jump" id="jumpToPreviewBtn">See your print</button>
</div>`;

export const SUBMIT_MODAL_HTML = `
<div class="modal-backdrop" id="submitModal" role="dialog" aria-modal="true" aria-labelledby="submitModalTitle">
  <div class="modal-card">
    <button type="button" class="btn btn-icon btn-sm modal-close" id="closeSubmitModal" aria-label="Close">${ICONS.close}</button>

    <div id="submitStepConfirm">
      <h2 id="submitModalTitle">Ready to send?</h2>
      <div class="confirm-paper"><img id="confirmPreviewImg" alt="Your print" /></div>
      <div class="nap-notice" id="confirmNapNotice" style="display:none">
        The cat’s asleep right now. Yours will wait in line and print when it wakes up.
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
      <p class="field-help">Everyone can see the wall, so nothing private please.</p>
      <div class="validation-box" id="submitErrorBox" role="alert"></div>
      <div class="modal-actions">
        <button type="button" class="btn" id="cancelSubmitBtn">Keep editing</button>
        <button type="button" class="btn btn-primary" id="confirmSendBtn">Send it</button>
      </div>
    </div>

    <div id="submitStepLoading" class="send-step" style="display:none" role="status" aria-live="polite">
      <div class="send-cat">${catHtml({ eager: true })}</div>
      <h2>Sending it over…</h2>
      <p>This can take a few seconds.</p>
    </div>

    <div id="submitStepSuccess" class="send-step" style="display:none" aria-live="polite">
      <div class="done-stage">
        <div class="done-feed"><div class="done-paper" id="slidingReceiptBox"><img id="successReceiptImg" alt="Your print" /></div></div>
        <div class="art-cat is-happy">${catHtml({ eager: true })}</div>
      </div>
      <h2>Got it, thank you!</h2>
      <p>It’s up on the wall here already. The real one prints next.</p>
      <p class="job-line"><span id="successJobId"></span><b id="successJobStatus" aria-live="polite"></b></p>
      <div class="modal-actions">
        <button type="button" class="btn" id="makeAnotherBtn">Make another</button>
        <button type="button" class="btn btn-primary" id="goToWallAfterSubmit">See it on the wall</button>
      </div>
    </div>
  </div>
</div>`;
