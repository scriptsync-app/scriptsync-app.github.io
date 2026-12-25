        // アイコンの初期化
        lucide.createIcons();

        // アプリケーション状態管理
        const state = {
            lines: [], // { id: string, text: string, time: number | null }
            mode: 'play', // 'play' | 'sync'
            activeLineIndex: -1,
            audioUrl: null,
            audioBlob: null, // 保存用に音声のBlobデータを保持
            audioFileName: ''
        };

        // DOM要素の取得
        const audioPlayer = document.getElementById('audioPlayer');
        const rawScriptInput = document.getElementById('rawScriptInput');
        const textFileInput = document.getElementById('textFileInput');
        const audioFileInput = document.getElementById('audioFileInput');
        const audioDropZone = document.getElementById('audioDropZone');
        const audioFileNameDisplay = document.getElementById('audioFileNameDisplay');
        const splitSentencesCheck = document.getElementById('splitSentencesCheck');
        const parseScriptBtn = document.getElementById('parseScriptBtn');
        const scriptContainer = document.getElementById('scriptContainer');
        const emptyState = document.getElementById('emptyState');
        const lineCountBadge = document.getElementById('lineCountBadge');

        // モード切替・UI要素
        const modePlayBtn = document.getElementById('modePlayBtn');
        const modeSyncBtn = document.getElementById('modeSyncBtn');
        const syncToolbar = document.getElementById('syncToolbar');
        const toggleSetupBtn = document.getElementById('toggleSetupBtn');
        const setupContent = document.getElementById('setupContent');
        const toggleSetupText = document.getElementById('toggleSetupText');
        const toggleSetupIcon = document.getElementById('toggleSetupIcon');
        const autoScrollCheck = document.getElementById('autoScrollCheck');
        const guideBanner = document.getElementById('guideBanner');
        const closeGuideBtn = document.getElementById('closeGuideBtn');

        // プレイヤーコントロール
        const playPauseBtn = document.getElementById('playPauseBtn');
        const seekBar = document.getElementById('seekBar');
        const currentTimeDisplay = document.getElementById('currentTimeDisplay');
        const durationDisplay = document.getElementById('durationDisplay');
        const playbackRateSelect = document.getElementById('playbackRateSelect');
        const skipBackBtn = document.getElementById('skipBackBtn');
        const skipForwardBtn = document.getElementById('skipForwardBtn');
        const prevLineBtn = document.getElementById('prevLineBtn');
        const nextLineBtn = document.getElementById('nextLineBtn');

        // ガイドバナーを閉じる
        closeGuideBtn.addEventListener('click', () => {
            guideBanner.style.display = 'none';
        });

        // ユーティリティ: トースト通知表示
        function showToast(message, type = 'info') {
            const toast = document.createElement('div');
            const bgColors = {
                info: 'bg-slate-800 text-white dark:bg-slate-700',
                success: 'bg-emerald-600 text-white',
                warning: 'bg-amber-600 text-white',
                error: 'bg-rose-600 text-white'
            };
            toast.className = `${bgColors[type] || bgColors.info} px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2 transition-all duration-300 transform translate-y-0 opacity-100`;
            toast.textContent = message;
            document.getElementById('toastContainer').appendChild(toast);

            setTimeout(() => {
                toast.classList.add('opacity-0', '-translate-y-2');
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }
