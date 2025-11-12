(function() {
  const displayEl = document.getElementById('display');
  const inputEl = document.getElementById('word');
  const statusEl = document.getElementById('status');
  const keyboardEl = document.getElementById('keyboard');

  const target = 'Съешь же ещё этих мягких французских булок, да выпей чаю.';

  // Отображаем текст
  const frag = document.createDocumentFragment();
  for (let i = 0; i < target.length; i++) {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = target[i];
    frag.appendChild(span);
  }
  displayEl.innerHTML = '';
  displayEl.appendChild(frag);
  const charSpans = Array.from(displayEl.querySelectorAll('.char'));

  // Раскладка клавиатуры (русская)
  const rows = [
    ['Ё','Й','Ц','У','К','Е','Н','Г','Ш','Щ','З','Х','Ъ'],
    ['Caps','Ф','Ы','В','А','П','Р','О','Л','Д','Ж','Э','Backspace'],
    ['Shift','Я','Ч','С','М','И','Т','Ь','Б','Ю',',','.','Shift'],
    ['Space']
  ];

  function buildKeyboard() {
    for (const row of rows) {
      const rowEl = document.createElement('div');
      rowEl.className = 'kb-row';
      for (const key of row) {
        const keyEl = document.createElement('div');
        keyEl.className = 'key';
        keyEl.dataset.label = key;
        if (key === 'Caps' || key === 'Shift' || key === 'Backspace') keyEl.classList.add('wide');
        if (key === 'Space') keyEl.classList.add('space');
        keyEl.textContent = key === 'Space' ? 'Пробел' : key;
        rowEl.appendChild(keyEl);
      }
      keyboardEl.appendChild(rowEl);
    }
  }
  buildKeyboard();

  function clearKeyHighlights() {
    keyboardEl.querySelectorAll('.key.highlight').forEach(k => k.classList.remove('highlight'));
  }

  function highlightForChar(ch) {
    clearKeyHighlights();
    if (!ch) return;

    // Пробел
    if (ch === ' ') {
      const el = keyboardEl.querySelector('[data-label="Space"]');
      if (el) el.classList.add('highlight');
      return;
    }

    const upper = ch.toUpperCase();
    const lower = ch.toLowerCase();

    const letterEl = keyboardEl.querySelector('[data-label="' + upper + '"]');
    if (letterEl) letterEl.classList.add('highlight');

    // Проверка: нужна ли заглавная буква
    const needsShift = ch === upper && upper !== lower;
    if (needsShift) {
      const shiftEl = keyboardEl.querySelector('[data-label="Shift"]');
      if (shiftEl) shiftEl.classList.add('highlight');
    }

    // Если символ — знак пунктуации, ищем напрямую
    if (ch === ',' || ch === '.' || ch === 'Ё' || ch === 'ё') {
      const el = keyboardEl.querySelector('[data-label="' + upper + '"]');
      if (el) el.classList.add('highlight');
    }
  }

  function update() {
    const typed = inputEl.value;
    let firstErrorIndex = -1;

    for (let i = 0; i < charSpans.length; i++) {
      const span = charSpans[i];
      span.classList.remove('ok', 'bad', 'current');
      if (i < typed.length) {
        if (typed[i] === target[i]) {
          span.classList.add('ok');
        } else {
          span.classList.add('bad');
          if (firstErrorIndex === -1) firstErrorIndex = i;
        }
      }
    }

    const idx = Math.min(typed.length, charSpans.length - 1);
    if (charSpans[idx]) charSpans[idx].classList.add('current');

    const nextChar = target[typed.length];
    highlightForChar(nextChar);

    if (firstErrorIndex !== -1) {
      statusEl.textContent = 'Ошибка на позиции ' + (firstErrorIndex + 1);
    } else {
      statusEl.textContent = '';
    }
  }

  // Поддержка горячих клавиш (реакция на реальное нажатие)
  window.addEventListener('keydown', (e) => {
    clearKeyHighlights();
    const label = e.key.toUpperCase();
    const keyEl = keyboardEl.querySelector(`[data-label="${label}"]`);
    if (keyEl) keyEl.classList.add('highlight');
    if (e.key === ' ') keyboardEl.querySelector('[data-label="Space"]').classList.add('highlight');
    if (e.key === 'Shift') keyboardEl.querySelectorAll('[data-label="Shift"]').forEach(s => s.classList.add('highlight'));
  });
  window.addEventListener('keyup', () => {
    clearKeyHighlights();
    const nextChar = target[inputEl.value.length];
    highlightForChar(nextChar);
  });

  inputEl.addEventListener('input', update);
  update();
})();
