        // スクリプト一覧のレンダリング
        function renderScript() {
            lineCountBadge.textContent = `${state.lines.length} 行`;

            if (state.lines.length === 0) {
                scriptContainer.innerHTML = '';
                scriptContainer.appendChild(emptyState);
                emptyState.style.display = 'flex';
                return;
            }

            emptyState.style.display = 'none';
            scriptContainer.innerHTML = '';

            state.lines.forEach((line, index) => {
                const isActive = index === state.activeLineIndex;
                const hasTime = line.time !== null && !isNaN(line.time);

                const row = document.createElement('div');
                row.id = `script-row-${index}`;
                row.className = `group rounded-xl p-3 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                    isActive
                        ? 'bg-indigo-50/90 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-500 shadow-sm'
                        : 'bg-white dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-slate-600'
                }`;

                // 左側：タイムスタンプバッジ + テキスト本文
                const leftArea = document.createElement('div');
                leftArea.className = `flex items-start gap-3 flex-1 ${state.mode === 'play' && hasTime ? 'cursor-pointer' : ''}`;

                if (state.mode === 'play') {
                    leftArea.addEventListener('click', () => {
                        if (hasTime) {
                            playFromTime(line.time, index);
                        } else {
                            showToast('この行にはまだ再生時間が紐付けられていません。「紐付け(編集)」モードで時間を設定してください。', 'warning');
                        }
                    });
                }

                // タイムスタンプ表示バッジ
                const timeBadge = document.createElement('span');
                timeBadge.className = `font-mono text-xs px-2 py-1 rounded-lg shrink-0 mt-0.5 flex items-center gap-1 ${
                    hasTime
                        ? (isActive ? 'bg-indigo-600 text-white font-semibold' : 'bg-slate-100 dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-medium')
                        : 'bg-slate-100 dark:bg-slate-700/50 text-slate-400 dark:text-slate-500'
                }`;
                timeBadge.innerHTML = hasTime
                    ? `<i data-lucide="play" class="w-3 h-3"></i>${formatTime(line.time, true)}`
                    : `未設定`;

                // テキスト表示
                const textEl = document.createElement('p');
                textEl.className = `text-sm sm:text-base leading-relaxed flex-1 ${
                    isActive ? 'text-indigo-950 dark:text-white font-medium' : 'text-slate-700 dark:text-slate-200'
                }`;
                textEl.textContent = line.text;

                leftArea.appendChild(timeBadge);
                leftArea.appendChild(textEl);
                row.appendChild(leftArea);

                // 右側：編集モード時のコントロール
                if (state.mode === 'sync') {
                    const controls = document.createElement('div');
                    controls.className = 'flex items-center gap-1.5 self-end sm:self-center shrink-0';

                    // 「現在位置をセット」ボタン（0.8秒前補正）
                    const stampBtn = document.createElement('button');
                    stampBtn.className = 'bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 shadow-sm';
                    stampBtn.innerHTML = `<i data-lucide="clock" class="w-3.5 h-3.5"></i><span>現在位置をセット</span>`;
                    stampBtn.title = '再生中の位置をこの行に紐付けます';
                    stampBtn.addEventListener('click', () => {
                        const current = audioPlayer.currentTime || 0;
                        const adjustedTime = Math.max(0, current - 0.8);
                        state.lines[index].time = Math.round(adjustedTime * 10) / 10;
                        renderScript();
                        showToast(`行 ${index + 1} に ${formatTime(state.lines[index].time, true)} をセットしました`, 'success');
                    });

                    // 秒数直接入力フィールド
                    const timeInput = document.createElement('input');
                    timeInput.type = 'text';
                    timeInput.placeholder = '00:00';
                    timeInput.value = hasTime ? formatTime(line.time, true) : '';
                    timeInput.title = '時間を直接入力 (例: 01:15 や 75.5)';
                    timeInput.className = 'w-20 text-xs font-mono text-center bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg py-1.5 px-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500';
                    timeInput.addEventListener('change', (e) => {
                        const val = e.target.value.trim();
                        if (val === '') {
                            state.lines[index].time = null;
                        } else {
                            const parsedSec = parseTimeString(val);
                            if (parsedSec !== null && parsedSec >= 0) {
                                state.lines[index].time = parsedSec;
                            } else {
                                showToast('時間の形式が正しくありません (例: 01:23 または 83.5)', 'error');
                            }
                        }
                        renderScript();
                    });

                    // テスト再生ボタン
                    const testPlayBtn = document.createElement('button');
                    testPlayBtn.className = 'p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors';
                    testPlayBtn.title = 'この行の時間から再生';
                    testPlayBtn.innerHTML = `<i data-lucide="play" class="w-4 h-4"></i>`;
                    testPlayBtn.addEventListener('click', () => {
                        if (state.lines[index].time !== null) {
                            playFromTime(state.lines[index].time, index);
                        } else {
                            showToast('時間が設定されていません', 'warning');
                        }
                    });

                    controls.appendChild(stampBtn);
                    controls.appendChild(timeInput);
                    controls.appendChild(testPlayBtn);
                    row.appendChild(controls);
                }

                scriptContainer.appendChild(row);
            });

            lucide.createIcons();
        }
