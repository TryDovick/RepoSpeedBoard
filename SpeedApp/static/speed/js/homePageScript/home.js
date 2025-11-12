(function () {
    const displayEl = document.getElementById('display');
    const inputEl = document.getElementById('word');
    const statusEl = document.getElementById('status');
    const resetBtn = document.getElementById('reset');
    const startBtn = document.getElementById('startBtn');
    const timerEl = document.getElementById('timer');
    const errorsEl = document.getElementById('errors');
    const speedEl = document.getElementById('speed');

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

    // Game state variables
    let state = 'idle'; // 'idle' | 'countdown' | 'running' | 'finished'
    let countdownInterval = null;
    let stopwatchInterval = null;
    let startTime = 0;
    let elapsedTime = 0;
    let errorCount = 0;
    let hasErrors = false;
    let previousTypedLength = 0; // Для отслеживания удаления символов
    let correctCharsCount = 0; // Количество правильно введенных символов

    function update() {
        const typed = inputEl.value;
        let firstErrorIndex = -1;
        let currentHasErrors = false;
        let currentCorrectChars = 0;

        // Проверяем, пользователь печатает вперед или удаляет символы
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

                    // Увеличиваем счетчик ошибок только при печати вперед
                    if (isTypingForward && firstErrorIndex === -1) {
                        firstErrorIndex = i;
                        // Проверяем, что это новая ошибка (не исправление старой)
                        if (i === typed.length - 1) {
                            errorCount++;
                            errorsEl.textContent = errorCount;
                        }
                    }
                }
            }
        }

        // Обновляем счетчик правильных символов
        correctCharsCount = currentCorrectChars;

        // Обновляем скорость в реальном времени
        updateSpeed();

        // Set caret/current position highlight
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
            // Рассчитываем скорость в знаках в минуту (CPM)
            const minutes = elapsedTime / 60000; // миллисекунды в минуты
            const cpm = Math.round(correctCharsCount / minutes);

            // Рассчитываем скорость в словах в минуту (WPM)
            // Стандартное слово = 5 символов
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

        // Обновляем скорость каждую секунду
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
            // Финальный расчет скорости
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

    resetBtn.addEventListener('click', function () {
        if (state === 'running') {
            inputEl.value = '';
            update();
            inputEl.focus();
        } else {
            toIdle();
        }
    });

    startBtn.addEventListener('click', startCountdown);

    // Initialize
    toIdle();
})();

function startCustomGame() {
    // Просто переходим по ссылке, вся логика на отдельной странице
    console.log("Запуск своей игры");
    // Можно добавить анимацию или предзагрузку если нужно
}