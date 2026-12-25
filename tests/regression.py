"""Browser regression for the standalone ScriptSync entry point.

Run with Python Playwright and Chromium. Optional SCRIPTSYNC_TEST_ASSETS points
to a directory containing downloaded tailwind.js and lucide.js for offline runs.
No test uses personal or copyrighted audio; the fixture is generated silence.
"""
import argparse
import io
import json
import os
import tempfile
import wave
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


def wav_data():
    stream = io.BytesIO()
    with wave.open(stream, 'wb') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(16000)
        f.writeframes(bytes(15 * 16000 * 2))
    return stream.getvalue()


def upload(page, selector, name, mime, buffer):
    page.locator(selector).set_input_files(dict(name=name, mimeType=mime, buffer=buffer))


def rows(page):
    return page.locator("#scriptContainer [id^='script-row-']")


def times(page):
    return page.evaluate("state.lines.map(l => l.time)")


def paused(page):
    page.locator('#audioPlayer').evaluate('(a) => a.pause()')


def download_project(page):
    with page.expect_download() as d:
        page.locator('#exportJsonBtn').click()
    path = d.value.path()
    return json.loads(Path(path).read_text()), d.value.suggested_filename


def setup(browser, entry, viewport):
    page = browser.new_page(viewport=viewport, accept_downloads=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    assets = os.environ.get('SCRIPTSYNC_TEST_ASSETS')
    if assets:
        assets = Path(assets)
        page.route('https://cdn.tailwindcss.com/**', lambda r: r.fulfill(path=assets/'tailwind.js', content_type='application/javascript'))
        page.route('https://unpkg.com/lucide@latest', lambda r: r.fulfill(path=assets/'lucide.js', content_type='application/javascript'))
        page.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    page.goto(entry.as_uri(), wait_until='load')
    page.wait_for_function('typeof lucide !== "undefined" && typeof state !== "undefined"')
    return page, errors


def run(browser, entry, fixture_in, fixture_out):
    page, errors = setup(browser, entry, {'width': 1280, 'height': 900})
    expect(page.locator('#lineCountBadge')).to_have_text('0 行')
    page.locator('#closeGuideBtn').click()
    expect(page.locator('#guideBanner')).to_be_hidden()
    page.locator('#toggleSetupBtn').click()
    expect(page.locator('#setupContent')).to_be_hidden()
    page.locator('#toggleSetupBtn').click()
    expect(page.locator('#setupContent')).to_be_visible()
    page.locator('#rawScriptInput').fill('Hello. How are you? I am fine.')
    page.locator('#splitSentencesCheck').check()
    page.locator('#parseScriptBtn').click()
    expect(rows(page)).to_have_count(3)
    assert times(page) == [None, None, None]
    page.locator('#splitSentencesCheck').uncheck()
    upload(page, '#textFileInput','sample.srt','text/plain',b'1\n00:00:01,250 --> 00:00:03,000\nFirst.\n\n2\n00:00:04,000 --> 00:00:05,000\nSecond.\n')
    expect(rows(page)).to_have_count(2)
    assert times(page) == [1.25, 4]
    upload(page,'#textFileInput','sample.txt','text/plain',b'[00:00] First.\n[00:05.2] Second.\nThird.')
    expect(rows(page)).to_have_count(3)
    assert times(page) == [0,5.2,None]
    upload(page,'#audioFileInput','fixture.wav','audio/wav',wav_data())
    page.wait_for_function('audioPlayer.duration === 15')
    expect(page.locator('#durationDisplay')).to_have_text('00:15')
    page.locator('#modeSyncBtn').click()
    expect(page.locator('#syncToolbar')).to_be_visible()
    page.locator('#autoDistributeBtn').click()
    assert times(page) == [0,5,10]
    page.locator('#clearTimestampsBtn').click()
    assert times(page) == [None,None,None]
    row = rows(page).nth(0)
    row.locator('input').fill('01:02.5')
    row.locator('input').press('Tab')
    assert times(page)[0] == 62.5
    rows(page).nth(0).locator('input').fill('0')
    rows(page).nth(0).locator('input').press('Tab')
    assert times(page)[0] == 0
    page.locator('#audioPlayer').evaluate('(a) => a.currentTime = 5.8')
    page.wait_for_function('Math.abs(audioPlayer.currentTime-5.8)<0.1')
    rows(page).nth(1).get_by_role('button',name='現在位置をセット').click()
    assert times(page)[1] == 5
    rows(page).nth(2).locator('input').fill('10')
    rows(page).nth(2).locator('input').press('Tab')
    assert times(page) == [0,5,10]
    page.locator('#modePlayBtn').click()
    expect(page.locator('#syncToolbar')).to_be_hidden()
    page.locator('#autoScrollCheck').uncheck()
    rows(page).nth(1).locator('p').click()
    page.wait_for_function('!audioPlayer.paused && state.activeLineIndex === 1')
    assert abs(page.locator('#audioPlayer').evaluate('(a) => a.currentTime') - 5) < 2
    paused(page)
    page.locator('#nextLineBtn').click()
    page.wait_for_function('!audioPlayer.paused && state.activeLineIndex === 2')
    paused(page)
    page.locator('#prevLineBtn').click()
    page.wait_for_function('state.activeLineIndex === 1')
    paused(page)
    page.locator('#playbackRateSelect').select_option('1.25')
    assert page.locator('#audioPlayer').evaluate('(a) => a.playbackRate') == 1.25
    page.locator('#audioPlayer').evaluate('(a) => a.currentTime = 6')
    page.locator('#skipBackBtn').click()
    assert abs(page.locator('#audioPlayer').evaluate('(a) => a.currentTime') - 1) < .2
    page.locator('#skipForwardBtn').click()
    assert abs(page.locator('#audioPlayer').evaluate('(a) => a.currentTime') - 6) < .2
    data, name = download_project(page)
    assert name == 'fixture_project.json' and data['version'] == 2
    assert data['audioFileName'] == 'fixture.wav' and data['audioDataUrl'].startswith('data:audio/wav;base64,')
    assert [l['time'] for l in data['lines']] == [0,5,10]
    assert [l['text'] for l in data['lines']] == ['First.','Second.','Third.']
    if fixture_out:
        fixture_out.write_text(json.dumps(data), encoding='utf8')
    # Import from original application, not only a constructed schema.
    legacy = json.loads(fixture_in.read_text()) if fixture_in else data
    upload(page,'#importJsonInput','old_project.json','application/json',json.dumps(legacy).encode())
    expect(page.locator('#audioFileNameDisplay')).to_have_text('復元済み: fixture.wav')
    page.wait_for_function('audioPlayer.duration === 15')
    assert times(page) == [0,5,10]
    restored, _ = download_project(page)
    assert restored['lines'] == legacy['lines'] and restored['audioDataUrl'] == legacy['audioDataUrl']
    # Script-only JSON round trip on a clean page.
    page2, errors2 = setup(browser,entry,{'width':390,'height':844})
    upload(page2,'#importJsonInput','script_only.json','application/json',json.dumps({'version':2,'lines':legacy['lines'],'audioDataUrl':None}).encode())
    expect(rows(page2)).to_have_count(3)
    data2,_ = download_project(page2)
    assert data2['audioDataUrl'] is None and data2['lines'] == legacy['lines']
    page2.locator('#demoBtn').click()
    expect(rows(page2)).to_have_count(5)
    page2.wait_for_function('audioPlayer.duration === 15')
    assert page2.evaluate('state.lines.map(l => l.time)') == [0,3,6,9,12]
    rows(page2).nth(3).locator('p').click()
    page2.wait_for_function('!audioPlayer.paused && state.activeLineIndex === 3')
    paused(page2)
    assert page2.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')
    assert not errors and not errors2, (errors,errors2)
    page.close()
    page2.close()
    print('PASS: text/SRT/sentence split, audio, synchronization, playback, rate, seeking, JSON round trip, demo, mobile layout')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--entry',type=Path,default=ROOT/'index.html')
    parser.add_argument('--fixture-in',type=Path)
    parser.add_argument('--fixture-out',type=Path)
    opt = parser.parse_args()
    with sync_playwright() as p:
        exe = os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE')
        browser = p.chromium.launch(executable_path=exe, args=['--no-sandbox','--disable-dev-shm-usage'])
        try:
            run(browser,opt.entry.resolve(),opt.fixture_in,opt.fixture_out)
        finally:
            browser.close()
