        // デモデータ生成
        document.getElementById('demoBtn').addEventListener('click', async () => {
            showToast('デモ用のスクリプトとガイド音声を生成しています...', 'info');

            const demoScript = [
                { id: crypto.randomUUID(), text: "1. こんにちは！ScriptSyncのデモへようこそ。", time: 0.0 },
                { id: crypto.randomUUID(), text: "2. 再生モードでは、このように任意の行をクリックするだけで、その場所から音声を再生できます。", time: 3.0 },
                { id: crypto.randomUUID(), text: "3. 語学学習のシャドーイングや、ポッドキャスト・会議録音の頭出しに最適です。", time: 6.0 },
                { id: crypto.randomUUID(), text: "4. 右上の「紐付け(編集)」に切り替えると、自分のテキストと音声を自由にリンクできます。", time: 9.0 },
                { id: crypto.randomUUID(), text: "5. ぜひお手持ちのテキストと音声ファイルをアップロードしてお試しください！", time: 12.0 }
            ];

            const sampleRate = 22050;
            const duration = 15;
            const numSamples = sampleRate * duration;
            const buffer = new ArrayBuffer(44 + numSamples * 2);
            const view = new DataView(buffer);

            const writeString = (offset, string) => {
                for (let i = 0; i < string.length; i++) {
                    view.setUint8(offset + i, string.charCodeAt(i));
                }
            };
            writeString(0, 'RIFF');
            view.setUint32(4, 36 + numSamples * 2, true);
            writeString(8, 'WAVE');
            writeString(12, 'fmt ');
            view.setUint32(16, 16, true);
            view.setUint16(20, 1, true);
            view.setUint16(22, 1, true);
            view.setUint32(24, sampleRate, true);
            view.setUint32(28, sampleRate * 2, true);
            view.setUint16(32, 2, true);
            view.setUint16(34, 16, true);
            writeString(36, 'data');
            view.setUint32(40, numSamples * 2, true);

            const freqs = [523.25, 587.33, 659.25, 783.99, 1046.50];
            for (let i = 0; i < numSamples; i++) {
                const t = i / sampleRate;
                const segment = Math.floor(t / 3);
                const localT = t % 3;
                const freq = freqs[segment] || 440;
                const env = Math.exp(-localT * 3.5);
                const sample = Math.sin(2 * Math.PI * freq * t) * env * 0.4;
                view.setInt16(44 + i * 2, sample * 0x7FFF, true);
            }

            const blob = new Blob([buffer], { type: 'audio/wav' });
            setAudioSource(blob, 'demo_guide_chimes.wav', 'デモ音声: 3秒ごとの合図音 (15秒)');
            rawScriptInput.value = demoScript.map(l => `[${formatTime(l.time, true)}] ${l.text}`).join('\n');
            state.lines = demoScript;
            state.activeLineIndex = -1;
            switchMode('play');
            showToast('デモの準備が整いました！行をクリックして再生してみてください。', 'success');
        });
