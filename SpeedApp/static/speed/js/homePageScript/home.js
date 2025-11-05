(function () {
    const displayEl = document.getElementById('display');
    const inputEl = document.getElementById('word');
    const statusEl = document.getElementById('status');
    const resetBtn = document.getElementById('reset');
    const startBtn = document.getElementById('startBtn');
    const timerEl = document.getElementById('timer');

    const target = 'Съешь же ещё этих мягких французских булок, да выпей чаю. Широкая электрификация южных губерний даст мощный толчок подъёму сельского хозяйства.';

    // Build visual spans for each character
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

        // Set caret/current position highlight
        const idx = Math.min(typed.length, charSpans.length - 1);
        if (charSpans[idx]) charSpans[idx].classList.add('current');

        if (firstErrorIndex !== -1) {
            statusEl.textContent = 'Допущена ошибка на позиции ' + (firstErrorIndex + 1) + ' — ожидается: "' + target[firstErrorIndex] + '"';
            statusEl.className = 'status';
            inputEl.style.borderColor = '#ef4444';
            inputEl.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.25)';
        } else {
            inputEl.style.borderColor = '';
            inputEl.style.boxShadow = '';
            if (typed.length === target.length) {
                statusEl.textContent = 'Отлично! Текст введён без ошибок.';
                statusEl.className = 'status ok';
                if (runInterval) { clearInterval(runInterval); runInterval = null; }
                state = 'finished';
                setInputEnabled(false);
                timerEl.textContent = '—';
                startBtn.disabled = false;
                startBtn.style.visibility = 'visible';
            } else {
                statusEl.textContent = '';
                statusEl.className = 'status';
            }
        }
    }

    inputEl.addEventListener('input', update);
    resetBtn.addEventListener('click', function () {
        inputEl.value = '';
        statusEl.textContent = '';
        statusEl.className = 'status';
        charSpans.forEach(s => s.className = 'char');
        inputEl.focus();
    });

    // --- Game state & timers ---
    let countdownInterval = null;
    let runInterval = null;
    let state = 'idle'; // 'idle' | 'countdown' | 'running' | 'finished'

    function setInputEnabled(enabled) {
        inputEl.disabled = !enabled;
    }

    function formatTime(seconds) {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return m + ':' + String(s).padStart(2, '0');
    }

    function clearAllIntervals() {
        if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
        if (runInterval) { clearInterval(runInterval); runInterval = null; }
    }

    function hardResetVisual() {
        inputEl.value = '';
        statusEl.textContent = '';
        statusEl.className = 'status';
        charSpans.forEach(s => s.className = 'char');
    }

    function toIdle() {
        clearAllIntervals();
        state = 'idle';
        setInputEnabled(false);
        startBtn.disabled = false;
        startBtn.style.visibility = 'visible';
        timerEl.textContent = '—';
        hardResetVisual();
    }

    function startCountdown() {
        clearAllIntervals();
        state = 'countdown';
        startBtn.disabled = true;
        startBtn.style.visibility = 'hidden';
        setInputEnabled(false);
        hardResetVisual();
        let left = 5;
        timerEl.textContent = left.toString();
        countdownInterval = setInterval(() => {
            left -= 1;
            if (left <= 0) {
                clearInterval(countdownInterval); countdownInterval = null;
                startRun();
            } else {
                timerEl.textContent = left.toString();
            }
        }, 1000);
    }

    function startRun() {
        state = 'running';
        setInputEnabled(true);
        inputEl.focus();
        let left = 95;
        timerEl.textContent = formatTime(left);
        runInterval = setInterval(() => {
            left -= 1;
            timerEl.textContent = formatTime(Math.max(left, 0));
            if (left <= 0) {
                clearInterval(runInterval); runInterval = null;
                
                statusEl.textContent = 'Время вышло! Вы не успели.';
                statusEl.className = 'status';
                setInputEnabled(false);
                toIdle();
            }
        }, 1000);
    }

    startBtn.addEventListener('click', startCountdown);

    
    toIdle();
})();