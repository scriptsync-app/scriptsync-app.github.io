        // モード切替
        function switchMode(newMode) {
            state.mode = newMode;
            if (newMode === 'play') {
                modePlayBtn.className = 'px-3 py-1.5 rounded-lg bg-white dark:bg-slate-600 text-indigo-600 dark:text-indigo-300 shadow-sm transition-all flex items-center gap-1.5';
                modeSyncBtn.className = 'px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all flex items-center gap-1.5';
                syncToolbar.classList.add('hidden');
            } else {
                modeSyncBtn.className = 'px-3 py-1.5 rounded-lg bg-white dark:bg-slate-600 text-amber-600 dark:text-amber-300 shadow-sm transition-all flex items-center gap-1.5';
                modePlayBtn.className = 'px-3 py-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all flex items-center gap-1.5';
                syncToolbar.classList.remove('hidden');
            }
            renderScript();
        }

        modePlayBtn.addEventListener('click', () => switchMode('play'));
        modeSyncBtn.addEventListener('click', () => switchMode('sync'));

        // セットアップエリアの折りたたみ
        let isSetupOpen = true;
        toggleSetupBtn.addEventListener('click', () => {
            isSetupOpen = !isSetupOpen;
            setupContent.style.display = isSetupOpen ? 'grid' : 'none';
            toggleSetupText.textContent = isSetupOpen ? '折りたたむ' : '展開する';
            toggleSetupIcon.setAttribute('data-lucide', isSetupOpen ? 'chevron-up' : 'chevron-down');
            lucide.createIcons();
        });

        // 編集ツールバー：均等仮割り当て
        document.getElementById('autoDistributeBtn').addEventListener('click', () => {
            if (state.lines.length === 0) return;
            const totalDuration = audioPlayer.duration;
            if (!totalDuration || isNaN(totalDuration)) {
                showToast('先に音声ファイルを読み込んでください', 'warning');
                return;
            }
            const interval = totalDuration / state.lines.length;
            state.lines.forEach((line, idx) => {
                line.time = Math.round(idx * interval * 10) / 10;
            });
            renderScript();
            showToast('音声の長さに応じて時間を均等に仮割り当てしました', 'success');
        });

        // 編集ツールバー：時間リセット
        document.getElementById('clearTimestampsBtn').addEventListener('click', () => {
            state.lines.forEach(line => line.time = null);
            renderScript();
            showToast('すべてのタイムスタンプをリセットしました', 'info');
        });
