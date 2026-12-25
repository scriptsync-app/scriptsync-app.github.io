        // テキストファイル読み込み
        textFileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (event) => {
                rawScriptInput.value = event.target.result;
                state.lines = parseScriptText(event.target.result, splitSentencesCheck.checked);
                state.activeLineIndex = -1;
                renderScript();
                showToast(`「${file.name}」を読み込みました (${state.lines.length}行)`, 'success');
            };
            reader.readAsText(file);
        });

        // テキストエリア反映ボタン
        parseScriptBtn.addEventListener('click', () => {
            const text = rawScriptInput.value;
            if (!text.trim()) {
                showToast('スクリプトのテキストを入力してください', 'warning');
                return;
            }
            state.lines = parseScriptText(text, splitSentencesCheck.checked);
            state.activeLineIndex = -1;
            renderScript();
            showToast(`${state.lines.length}行のスクリプトを反映しました`, 'success');
        });

        // 音声ファイル読み込み処理
        function handleAudioFile(file) {
            if (!file) return;
            setAudioSource(file, file.name, `選択中: ${file.name}`);
            showToast(`音声「${file.name}」を読み込みました`, 'success');
        }

        // 音声ファイル選択・ドラッグ＆ドロップのイベント登録
        audioFileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleAudioFile(e.target.files[0]);
            }
        });

        audioDropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            audioDropZone.classList.add('border-indigo-500', 'bg-indigo-50/50', 'dark:bg-indigo-900/20');
        });

        audioDropZone.addEventListener('dragleave', () => {
            audioDropZone.classList.remove('border-indigo-500', 'bg-indigo-50/50', 'dark:bg-indigo-900/20');
        });

        audioDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            audioDropZone.classList.remove('border-indigo-500', 'bg-indigo-50/50', 'dark:bg-indigo-900/20');
            if (e.dataTransfer.files.length > 0) {
                handleAudioFile(e.dataTransfer.files[0]);
            }
        });
