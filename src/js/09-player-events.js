        // オーディオプレイヤーのイベントリスナー
        playPauseBtn.addEventListener('click', () => {
            if (!audioPlayer.src) {
                showToast('音声ファイルを選択してください', 'warning');
                return;
            }
            if (audioPlayer.paused) {
                audioPlayer.play();
            } else {
                audioPlayer.pause();
            }
        });

        audioPlayer.addEventListener('play', () => {
            playPauseBtn.innerHTML = '<i data-lucide="pause" class="w-5 h-5"></i>';
            lucide.createIcons();
        });

        audioPlayer.addEventListener('pause', () => {
            playPauseBtn.innerHTML = '<i data-lucide="play" class="w-5 h-5 ml-0.5"></i>';
            lucide.createIcons();
        });

        audioPlayer.addEventListener('loadedmetadata', () => {
            seekBar.max = audioPlayer.duration;
            durationDisplay.textContent = formatTime(audioPlayer.duration);
        });

        audioPlayer.addEventListener('timeupdate', () => {
            seekBar.value = audioPlayer.currentTime;
            currentTimeDisplay.textContent = formatTime(audioPlayer.currentTime);
            syncHighlightWithAudio();
        });

        seekBar.addEventListener('input', () => {
            audioPlayer.currentTime = seekBar.value;
            currentTimeDisplay.textContent = formatTime(seekBar.value);
        });

        playbackRateSelect.addEventListener('change', (e) => {
            audioPlayer.playbackRate = parseFloat(e.target.value);
        });

        skipBackBtn.addEventListener('click', () => {
            if (audioPlayer.src) audioPlayer.currentTime = Math.max(0, audioPlayer.currentTime - 5);
        });

        skipForwardBtn.addEventListener('click', () => {
            if (audioPlayer.src) audioPlayer.currentTime = Math.min(audioPlayer.duration || 0, audioPlayer.currentTime + 5);
        });

        prevLineBtn.addEventListener('click', () => {
            const targetIdx = Math.max(0, state.activeLineIndex - 1);
            if (state.lines[targetIdx] && state.lines[targetIdx].time !== null) {
                playFromTime(state.lines[targetIdx].time, targetIdx);
            }
        });

        nextLineBtn.addEventListener('click', () => {
            const targetIdx = Math.min(state.lines.length - 1, state.activeLineIndex + 1);
            if (state.lines[targetIdx] && state.lines[targetIdx].time !== null) {
                playFromTime(state.lines[targetIdx].time, targetIdx);
            }
        });

        // キーボードショートカット
        document.addEventListener('keydown', (e) => {
            if (['TEXTAREA', 'INPUT', 'SELECT'].includes(document.activeElement.tagName)) return;
            if (e.code === 'Space') {
                e.preventDefault();
                playPauseBtn.click();
            } else if (e.code === 'ArrowLeft') {
                e.preventDefault();
                skipBackBtn.click();
            } else if (e.code === 'ArrowRight') {
                e.preventDefault();
                skipForwardBtn.click();
            }
        });
