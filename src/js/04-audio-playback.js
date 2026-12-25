        // 音声ソースの切替（ファイル、保存済みプロジェクト、デモに共通）
        function setAudioSource(blob, fileName, displayText) {
            if (state.audioUrl) URL.revokeObjectURL(state.audioUrl);
            state.audioBlob = blob;
            state.audioUrl = URL.createObjectURL(blob);
            state.audioFileName = fileName;
            audioPlayer.src = state.audioUrl;
            audioFileNameDisplay.textContent = displayText;
        }

        // 指定した時間から再生
        function playFromTime(seconds, lineIndex = -1) {
            if (!audioPlayer.src) {
                showToast('先に音声ファイルをアップロードしてください', 'warning');
                return;
            }
            audioPlayer.currentTime = seconds;
            audioPlayer.play().catch(err => {
                console.error(err);
                showToast('音声の再生に失敗しました', 'error');
            });
            if (lineIndex !== -1) {
                setActiveLine(lineIndex, false);
            }
        }

        // アクティブな行の更新とハイライト
        function setActiveLine(index, shouldScroll = true) {
            if (state.activeLineIndex === index) return;
            state.activeLineIndex = index;
            renderScript();

            if (index >= 0 && state.lines[index]) {
                if (shouldScroll && autoScrollCheck.checked) {
                    const rowEl = document.getElementById(`script-row-${index}`);
                    if (rowEl) {
                        rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }
            }
        }

        // 再生時間に応じたアクティブ行の自動判定
        function syncHighlightWithAudio() {
            const current = audioPlayer.currentTime;
            let matchedIndex = -1;

            for (let i = 0; i < state.lines.length; i++) {
                const t = state.lines[i].time;
                if (t !== null && t <= current + 0.15) {
                    if (matchedIndex === -1 || t >= state.lines[matchedIndex].time) {
                        matchedIndex = i;
                    }
                }
            }

            if (matchedIndex !== -1 && matchedIndex !== state.activeLineIndex) {
                setActiveLine(matchedIndex, true);
            }
        }
