        // ユーティリティ: BlobをBase64 DataURLに変換
        function blobToDataURL(blob) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
        }

        // JSONエクスポート（音声ファイルとスクリプトをまとめて保存）
        document.getElementById('exportJsonBtn').addEventListener('click', async () => {
            if (state.lines.length === 0 && !state.audioBlob) {
                showToast('保存するスクリプトまたは音声がありません', 'warning');
                return;
            }

            showToast('音声とスクリプトをまとめて保存ファイルを生成しています...', 'info');

            try {
                let audioDataUrl = null;
                if (state.audioBlob) {
                    audioDataUrl = await blobToDataURL(state.audioBlob);
                }

                const data = {
                    version: 2,
                    exportedAt: new Date().toISOString(),
                    audioFileName: state.audioFileName || 'audio.wav',
                    audioDataUrl: audioDataUrl,
                    lines: state.lines
                };

                const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                const baseName = state.audioFileName ? state.audioFileName.replace(/\.[^/.]+$/, "") : 'scriptsync';
                a.href = url;
                a.download = `${baseName}_project.json`;
                a.click();
                URL.revokeObjectURL(url);

                if (audioDataUrl) {
                    showToast('音声ファイルとスクリプトをまとめて保存しました！', 'success');
                } else {
                    showToast('スクリプトの紐付けデータを保存しました（音声は未選択）', 'success');
                }
            } catch (err) {
                console.error(err);
                showToast('保存ファイルの生成中にエラーが発生しました（ファイルサイズが大きすぎる可能性があります）', 'error');
            }
        });

        // JSONインポート（音声ファイルとスクリプトをまとめて復元）
        document.getElementById('importJsonInput').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = async (event) => {
                try {
                    const data = JSON.parse(event.target.result);
                    if (Array.isArray(data.lines)) {
                        state.lines = data.lines;
                        rawScriptInput.value = state.lines.map(l => l.time !== null ? `[${formatTime(l.time, true)}] ${l.text}` : l.text).join('\n');
                        state.activeLineIndex = -1;
                        renderScript();

                        if (data.audioDataUrl) {
                            const res = await fetch(data.audioDataUrl);
                            const blob = await res.blob();
                            const fileName = data.audioFileName || 'restored_audio';
                            setAudioSource(blob, fileName, `復元済み: ${fileName}`);
                            showToast('音声ファイルとスクリプトをまとめて復元しました！すぐに再生できます。', 'success');
                        } else {
                            showToast('スクリプトデータを読み込みました。音声ファイルも選択してください。', 'success');
                        }
                    } else {
                        throw new Error('Invalid format');
                    }
                } catch (err) {
                    console.error(err);
                    showToast('保存ファイルの読み込みに失敗しました', 'error');
                }
            };
            reader.readAsText(file);
            e.target.value = '';
        });
