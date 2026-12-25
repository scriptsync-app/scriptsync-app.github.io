        // ユーティリティ: 秒数を MM:SS または MM:SS.d にフォーマット
        function formatTime(seconds, showDecimals = false) {
            if (seconds === null || seconds === undefined || isNaN(seconds)) return '--:--';
            const mins = Math.floor(seconds / 60);
            const secs = Math.floor(seconds % 60);
            const base = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            if (showDecimals) {
                const tenths = Math.floor((seconds % 1) * 10);
                return `${base}.${tenths}`;
            }
            return base;
        }

        // ユーティリティ: 文字列（"01:23" や "83.5"）を秒数に変換
        function parseTimeString(str) {
            if (!str) return null;
            str = str.trim();
            if (str.includes(':')) {
                const parts = str.split(':').map(Number);
                if (parts.some(isNaN)) return null;
                if (parts.length === 2) return parts[0] * 60 + parts[1];
                if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
            }
            const num = parseFloat(str);
            return isNaN(num) ? null : num;
        }

        // テキストのパース処理（通常テキスト・タイムスタンプ付き・SRT簡易対応）
        function parseScriptText(rawText, splitBySentence = false) {
            let processedText = rawText;
            if (splitBySentence) {
                // 英語のピリオド・感嘆符・疑問符（後ろにスペースや引用符が続く場合）および日本語の句点・感嘆符・疑問符の後ろに改行を挿入
                processedText = processedText
                    .replace(/([.!?]+["'”’\)\]]*)(\s+)(?=[A-Z0-9"“‘\(\[「『])/g, '$1\n')
                    .replace(/([。！？]+["'”’\)\]]*)/g, '$1\n');
            }

            const rawLines = processedText.split(/\r?\n/);
            const parsed = [];
            const timeTagRegex = /^\[?(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d+)?)\]?\s*(.*)$/;
            const srtTimeRegex = /^(\d{2}:\d{2}:\d{2}[.,]\d{3})\s*-->/;

            let pendingSrtTime = null;

            for (let i = 0; i < rawLines.length; i++) {
                const line = rawLines[i].trim();
                if (!line) continue;

                // SRTのインデックス番号行をスキップ
                if (/^\d+$/.test(line) && i + 1 < rawLines.length && srtTimeRegex.test(rawLines[i + 1].trim())) {
                    continue;
                }

                // SRTのタイムコード行
                const srtMatch = line.match(srtTimeRegex);
                if (srtMatch) {
                    pendingSrtTime = parseTimeString(srtMatch[1].replace(',', '.'));
                    continue;
                }

                if (pendingSrtTime !== null) {
                    parsed.push({
                        id: crypto.randomUUID(),
                        text: line,
                        time: pendingSrtTime
                    });
                    pendingSrtTime = null;
                    continue;
                }

                // 行頭のタイムスタンプをチェック
                const match = line.match(timeTagRegex);
                if (match && match[2]) {
                    const sec = parseTimeString(match[1].replace(',', '.'));
                    parsed.push({
                        id: crypto.randomUUID(),
                        text: match[2],
                        time: sec
                    });
                } else {
                    parsed.push({
                        id: crypto.randomUUID(),
                        text: line,
                        time: null
                    });
                }
            }
            return parsed;
        }
