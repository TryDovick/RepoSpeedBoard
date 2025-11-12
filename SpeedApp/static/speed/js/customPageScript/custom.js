(function () {
    const displayEl = document.getElementById('display');
    const inputEl = document.getElementById('word');
    const statusEl = document.getElementById('status');
    const resetBtn = document.getElementById('reset');
    const startBtn = document.getElementById('startBtn');
    const timerEl = document.getElementById('timer');
    const errorsEl = document.getElementById('errors');
    const speedEl = document.getElementById('speed');
    const backBtn = document.getElementById('backBtn');
    const textSelectionEl = document.getElementById('textSelection');
    const gameAreaEl = document.getElementById('gameArea');
    const textOptions = document.querySelectorAll('.text-option');

    let target = ''; // Текст будет устанавливаться при выборе

    // Game state variables
    let state = 'idle'; // 'idle' | 'countdown' | 'running' | 'finished'
    let countdownInterval = null;
    let stopwatchInterval = null;
    let startTime = 0;
    let elapsedTime = 0;
    let errorCount = 0;
    let hasErrors = false;
    let previousTypedLength = 0;
    let correctCharsCount = 0;

    // Обработчики выбора текста
    textOptions.forEach(option => {
        option.addEventListener('click', function () {
            const selectedText = this.getAttribute('data-text');
            selectText(selectedText);
        });
    });

    function selectText(text) {
        target = text;

        // Строим визуальное представление текста
        const frag = document.createDocumentFragment();
        for (let i = 0; i < target.length; i++) {
            const span = document.createElement('span');
            span.className = 'char';
            span.textContent = target[i];
            frag.appendChild(span);
        }
        displayEl.innerHTML = '';
        displayEl.appendChild(frag);

        // Переключаем видимость блоков
        textSelectionEl.style.display = 'none';
        gameAreaEl.style.display = 'block';

        // Сбрасываем состояние игры
        toIdle();
    }

    function backToSelection() {
        textSelectionEl.style.display = 'block';
        gameAreaEl.style.display = 'none';
        target = '';
        toIdle();
    }

    function update() {
        if (!target) return;

        const typed = inputEl.value;
        let firstErrorIndex = -1;
        let currentHasErrors = false;
        let currentCorrectChars = 0;

        const charSpans = Array.from(displayEl.querySelectorAll('.char'));
        const isTypingForward = typed.length >= previousTypedLength;
        previousTypedLength = typed.length;

        for (let i = 0; i < charSpans.length; i++) {
            const span = charSpans[i];
            span.classList.remove('ok', 'bad', 'current');

            if (i < typed.length) {
                if (typed[i] === target[i]) {
                    span.classList.add('ok');
                    currentCorrectChars++;
                } else {
                    span.classList.add('bad');
                    currentHasErrors = true;

                    if (isTypingForward && firstErrorIndex === -1) {
                        firstErrorIndex = i;
                        if (i === typed.length - 1) {
                            errorCount++;
                            errorsEl.textContent = errorCount;
                        }
                    }
                }
            }
        }

        correctCharsCount = currentCorrectChars;
        updateSpeed();

        const idx = Math.min(typed.length, charSpans.length - 1);
        if (charSpans[idx]) charSpans[idx].classList.add('current');

        if (firstErrorIndex !== -1) {
            statusEl.textContent = 'Допущена ошибка на позиции ' + (firstErrorIndex + 1) + ' — ожидается: "' + target[firstErrorIndex] + '"';
            statusEl.className = 'status';
            inputEl.style.borderColor = '#ef4444';
            inputEl.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.25)';
            hasErrors = true;
        } else {
            inputEl.style.borderColor = '';
            inputEl.style.boxShadow = '';
            if (typed.length === target.length) {
                finishGame(true);
            } else {
                statusEl.textContent = '';
                statusEl.className = 'status';
                hasErrors = false;
            }
        }
    }

    function updateSpeed() {
        if (elapsedTime > 0 && correctCharsCount > 0) {
            const minutes = elapsedTime / 60000;
            const wpm = Math.round(correctCharsCount / 1 / minutes);
            speedEl.textContent = `${wpm} зн/мин`;
        } else {
            speedEl.textContent = '—';
        }
    }

    function formatTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const milliseconds = Math.floor((ms % 1000) / 10);

        if (minutes > 0) {
            return `${minutes}:${String(seconds).padStart(2, '0')}.${String(milliseconds).padStart(2, '0')}`;
        }
        return `${seconds}.${String(milliseconds).padStart(2, '0')}`;
    }

    function updateStopwatch() {
        const currentTime = Date.now();
        elapsedTime = currentTime - startTime;
        timerEl.textContent = formatTime(elapsedTime);

        if (state === 'running') {
            updateSpeed();
        }
    }

    function setInputEnabled(enabled) {
        inputEl.disabled = !enabled;
    }

    function clearAllIntervals() {
        if (countdownInterval) {
            clearInterval(countdownInterval);
            countdownInterval = null;
        }
        if (stopwatchInterval) {
            clearInterval(stopwatchInterval);
            stopwatchInterval = null;
        }
    }

    function hardResetVisual() {
        inputEl.value = '';
        statusEl.textContent = '';
        statusEl.className = 'status';
        const charSpans = Array.from(displayEl.querySelectorAll('.char'));
        charSpans.forEach(s => s.className = 'char');
        errorsEl.textContent = '0';
        speedEl.textContent = '—';
        errorCount = 0;
        correctCharsCount = 0;
        hasErrors = false;
        previousTypedLength = 0;
        inputEl.style.borderColor = '';
        inputEl.style.boxShadow = '';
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
        if (!target) return;

        clearAllIntervals();
        state = 'countdown';
        startBtn.disabled = true;
        startBtn.style.visibility = 'hidden';
        setInputEnabled(false);
        hardResetVisual();

        let left = 3;
        timerEl.textContent = left.toString();

        countdownInterval = setInterval(() => {
            left -= 1;
            if (left <= 0) {
                clearInterval(countdownInterval);
                countdownInterval = null;
                startGame();
            } else {
                timerEl.textContent = left.toString();
            }
        }, 1000);
    }

    function startGame() {
        state = 'running';
        setInputEnabled(true);
        inputEl.focus();
        startTime = Date.now();
        elapsedTime = 0;
        errorCount = 0;
        correctCharsCount = 0;
        hasErrors = false;
        previousTypedLength = 0;

        stopwatchInterval = setInterval(updateStopwatch, 10);
    }

    function finishGame(success) {
        clearAllIntervals();
        state = 'finished';
        setInputEnabled(false);

        if (success) {
            updateSpeed();
            const timeString = formatTime(elapsedTime);
            const finalWpm = speedEl.textContent;
            statusEl.textContent = `Успех! Время: ${timeString}, ошибок: ${errorCount}, скорость: ${finalWpm}`;
            statusEl.className = 'status ok';
        }

        startBtn.disabled = false;
        startBtn.style.visibility = 'visible';
    }

    // Event listeners
    inputEl.addEventListener('input', update);
    startBtn.addEventListener('click', startCountdown);
    backBtn.addEventListener('click', backToSelection);

    resetBtn.addEventListener('click', function () {
        if (state === 'running') {
            inputEl.value = '';
            update();
            inputEl.focus();
        } else {
            toIdle();
        }
    });

    // Initialize
    toIdle();
})();