// Content Script для работы со страницей YouTube
// Извлекает субтитры (транскрипт) и информацию о видео
// Исправленная версия с правильным порядком приоритетов и обработкой ошибок

(function() {
    'use strict';

    // Кэш для результатов (чтобы не запрашивать повторно)
    const subtitleCache = new Map();

    // Слушаем сообщения от popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'getSubtitles') {
            getSubtitles().then(subtitles => {
                sendResponse({ success: true, data: subtitles });
            }).catch(error => {
                console.error('Ошибка получения субтитров:', error);
                sendResponse({ success: false, error: error.message });
            });
            return true; // Асинхронный ответ
        }
        
        if (request.action === 'getVideoInfo') {
            const videoInfo = getVideoInfo();
            sendResponse({ success: true, data: videoInfo });
            return true;
        }
    });

    /**
     * Главная функция получения субтитров
     * Правильный порядок приоритетов: API → Direct → UI
     */
    async function getSubtitles() {
        const videoId = getVideoId();
        if (!videoId) {
            throw new Error('Не удалось определить ID видео. Убедитесь, что вы на странице видео YouTube.');
        }

        console.log('Начинаем получение транскрипта для видео:', videoId);

        // Метод 1: API через данные страницы (самый надежный)
        let transcriptText = null;
        let selectedTrack = null;
        
        // Получаем треки для определения языка и типа
        const captionTracks = await getCaptionTracks();
        if (captionTracks && captionTracks.length > 0) {
            try {
                selectedTrack = selectBestTrack(captionTracks);
            } catch (error) {
                // Если английских субтитров нет, выбрасываем ошибку
                throw new Error('Английские субтитры не найдены. Убедитесь, что у видео есть английские субтитры (автоматические или авторские).');
            }
        }
        
        // Проверяем кэш с учетом языка и типа
        const cacheKey = selectedTrack 
            ? `${videoId}_${selectedTrack.languageCode || 'unknown'}_${selectedTrack.kind || 'unknown'}`
            : `${videoId}_unknown_unknown`;
            
        if (subtitleCache.has(cacheKey)) {
            console.log('Используем кэшированные субтитры:', cacheKey);
            return subtitleCache.get(cacheKey);
        }

        transcriptText = await tryMethodApi(videoId);
        if (transcriptText && transcriptText.length > 50) {
            const result = {
                text: transcriptText,
                method: 'API',
                videoId: videoId
            };
            subtitleCache.set(cacheKey, result);
            return result;
        }

        // Метод 2: Прямой запрос к API (fallback)
        transcriptText = await tryMethodDirect(videoId);
        if (transcriptText && transcriptText.length > 50) {
            const result = {
                text: transcriptText,
                method: 'Direct',
                videoId: videoId
            };
            subtitleCache.set(cacheKey, result);
            return result;
        }

        // Метод 3: UI (последний resort)
        transcriptText = await tryMethodUI();
        if (transcriptText && transcriptText.length > 50) {
            const result = {
                text: transcriptText,
                method: 'UI',
                videoId: videoId
            };
            subtitleCache.set(cacheKey, result);
            return result;
        }

        throw new Error('Не удалось получить транскрипт. Убедитесь, что у видео есть субтитры (нажмите на иконку CC в плеере).');
    }

    /**
     * Метод 1: Получение через API используя данные страницы (наиболее надежный)
     */
    async function tryMethodApi(videoId) {
        try {
            // Получаем список доступных треков субтитров
            const captionTracks = await getCaptionTracks();
            
            if (!captionTracks || captionTracks.length === 0) {
                console.log('Треки субтитров не найдены в данных страницы');
                return null;
            }

            console.log('Найдено треков субтитров:', captionTracks.length);

            // Выбираем ТОЛЬКО английский трек
            let selectedTrack;
            try {
                selectedTrack = selectBestTrack(captionTracks);
            } catch (error) {
                // Если английских субтитров нет, возвращаем null
                console.log('Английские субтитры не найдены:', error.message);
                return null;
            }
            
            if (!selectedTrack || !selectedTrack.baseUrl) {
                console.log('Не удалось получить URL субтитров');
                return null;
            }

            console.log('Выбран трек:', {
                language: selectedTrack.languageCode,
                kind: selectedTrack.kind,
                name: selectedTrack.name?.simpleText
            });

            // Загружаем субтитры через background script (обход CORS)
            const subtitleText = await fetchSubtitlesViaBackground(selectedTrack.baseUrl, selectedTrack);
            
            if (!subtitleText) {
                return null;
            }

            // Парсим в зависимости от формата
            const formats = [
                { fmt: 'json3', parser: parseJSONSubtitles },
                { fmt: 'vtt', parser: parseVTTSubtitles },
                { fmt: 'xml', parser: parseXMLSubtitles }
            ];

            for (const format of formats) {
                try {
                    // Пробуем загрузить в нужном формате
                    const urlWithFormat = addFormatToUrl(selectedTrack.baseUrl, format.fmt);
                    const response = await fetchSubtitlesViaBackground(urlWithFormat, selectedTrack);
                    
                    if (response) {
                        const parsedText = format.parser(response);
                        if (parsedText && parsedText.trim().length > 50) {
                            console.log(`Успешно получен транскрипт в формате ${format.fmt}, длина:`, parsedText.length);
                            return parsedText.trim();
                        }
                    }
                } catch (e) {
                    console.log(`Ошибка загрузки в формате ${format.fmt}:`, e.message);
                    continue;
                }
            }

            // Если не получилось с форматами, пробуем парсить то, что получили
            for (const format of formats) {
                try {
                    const parsedText = format.parser(subtitleText);
                    if (parsedText && parsedText.trim().length > 50) {
                        return parsedText.trim();
                    }
                } catch (e) {
                    continue;
                }
            }

            return null;
        } catch (error) {
            console.error('Ошибка получения транскрипта через API:', error);
            return null;
        }
    }

    /**
     * Получает список доступных треков субтитров из данных страницы
     */
    async function getCaptionTracks() {
        // Метод 1: Из window объекта (самый быстрый)
        if (window.ytInitialPlayerResponse) {
            const tracks = window.ytInitialPlayerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
            if (tracks && tracks.length > 0) {
                return tracks;
            }
        }

        // Метод 2: Ищем в скриптах страницы (более надежный парсинг)
        const scripts = document.querySelectorAll('script');
        for (const script of scripts) {
            const text = script.textContent;
            if (text && text.includes('ytInitialPlayerResponse')) {
                // Улучшенное регулярное выражение для поиска JSON
                const patterns = [
                    /ytInitialPlayerResponse\s*=\s*({.+?});/s,
                    /var ytInitialPlayerResponse\s*=\s*({.+?});/s,
                    /"ytInitialPlayerResponse"\s*:\s*({.+?})/s
                ];

                for (const pattern of patterns) {
                    const match = text.match(pattern);
                    if (match && match[1]) {
                        try {
                            // Безопасный парсинг с обработкой ошибок
                            const data = JSON.parse(match[1]);
                            const tracks = data?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
                            if (tracks && Array.isArray(tracks) && tracks.length > 0) {
                                return tracks;
                            }
                        } catch (e) {
                            // Пробуем найти JSON более точно
                            const jsonMatch = match[1].match(/\{.*\}/s);
                            if (jsonMatch) {
                                try {
                                    const data = JSON.parse(jsonMatch[0]);
                                    const tracks = data?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
                                    if (tracks && Array.isArray(tracks) && tracks.length > 0) {
                                        return tracks;
                                    }
                                } catch (e2) {
                                    // Продолжаем поиск
                                    continue;
                                }
                            }
                        }
                    }
                }
            }
        }

        // Метод 3: Ждем загрузки и пробуем снова
        await new Promise(resolve => setTimeout(resolve, 1500));
        if (window.ytInitialPlayerResponse) {
            const tracks = window.ytInitialPlayerResponse?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
            if (tracks && tracks.length > 0) {
                return tracks;
            }
        }

        return null;
    }

    /**
     * Выбирает лучший трек субтитров - ТОЛЬКО АНГЛИЙСКИЙ
     */
    function selectBestTrack(captionTracks) {
        // ПРИНУДИТЕЛЬНО ищем только английские субтитры
        const englishLanguages = ['en', 'en-US', 'en-GB', 'en-CA', 'en-AU'];

        // Разделяем треки по типам
        const tracksByKind = {
            author: [],      // Авторские
            asr: [],         // Автоматические
            community: []    // Сообщества
        };

        captionTracks.forEach(track => {
            const kind = track.kind || 'asr';
            if (kind === 'asr') {
                tracksByKind.asr.push(track);
            } else if (kind === 'community') {
                tracksByKind.community.push(track);
            } else {
                tracksByKind.author.push(track);
            }
        });

        // Приоритет: авторские > сообщества > автоматические
        const kindPriority = ['author', 'community', 'asr'];

        // Ищем ТОЛЬКО английские субтитры
        for (const kind of kindPriority) {
            const tracks = tracksByKind[kind];
            if (tracks.length === 0) continue;

            // Ищем только английские треки
            for (const lang of englishLanguages) {
                const track = tracks.find(t => 
                    t.languageCode === lang || 
                    t.languageCode.startsWith('en')
                );
                if (track) {
                    console.log(`Выбран ${kind} трек на языке ${track.languageCode}`);
                    return track;
                }
            }
        }

        // Если английских нет, выбрасываем ошибку
        throw new Error('Английские субтитры не найдены. Убедитесь, что у видео есть английские субтитры.');
    }

    /**
     * Загружает субтитры через background script (обход CORS)
     */
    async function fetchSubtitlesViaBackground(url, selectedTrack = null) {
        return new Promise((resolve, reject) => {
            // Пробуем сначала напрямую (может сработать)
            fetch(url, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Accept': '*/*'
                }
            }).then(response => {
                if (response.ok) {
                    return response.text();
                }
                throw new Error(`HTTP ${response.status}`);
            }).then(text => {
                resolve(text);
            }).catch(error => {
                // Если прямой запрос не сработал (CORS), используем background script
                console.log('Прямой запрос не сработал, используем background:', error.message);
                
                const videoId = getVideoId();
                const selectedLanguage = selectedTrack?.languageCode || 'en';
                
                chrome.runtime.sendMessage({
                    action: 'fetchSubtitles',
                    url: url,
                    videoId: videoId,
                    language: selectedLanguage
                }, (response) => {
                    if (chrome.runtime.lastError) {
                        console.error('Ошибка background script:', chrome.runtime.lastError);
                        resolve(null);
                        return;
                    }
                    
                    if (response && response.success) {
                        resolve(response.data);
                    } else {
                        resolve(null);
                    }
                });
            });
        });
    }

    /**
     * Добавляет параметр формата к URL
     */
    function addFormatToUrl(baseUrl, format) {
        if (baseUrl.includes('fmt=')) {
            return baseUrl.replace(/fmt=[^&]+/, `fmt=${format}`);
        }
        return baseUrl + (baseUrl.includes('?') ? '&' : '?') + `fmt=${format}`;
    }

    /**
     * Метод 2: Прямой запрос к timedtext API
     */
    async function tryMethodDirect(videoId) {
        try {
            // ПРИНУДИТЕЛЬНО используем только английские языки
            const availableLanguages = ['en', 'en-US', 'en-GB', 'en-CA', 'en-AU'];
            const formats = ['json3', 'vtt', 'xml'];

            for (const lang of availableLanguages) {
                for (const fmt of formats) {
                    try {
                        const url = `https://www.youtube.com/api/timedtext?v=${videoId}&lang=${lang}&fmt=${fmt}`;
                        
                        const response = await fetch(url, {
                            method: 'GET',
                            credentials: 'include',
                            headers: {
                                'Accept': '*/*'
                            }
                        });

                        if (response.ok) {
                            const text = await response.text();
                            let parsed = null;

                            if (fmt === 'json3') {
                                parsed = parseJSONSubtitles(text);
                            } else if (fmt === 'vtt') {
                                parsed = parseVTTSubtitles(text);
                            } else {
                                parsed = parseXMLSubtitles(text);
                            }

                            if (parsed && parsed.trim().length > 50) {
                                console.log(`Прямой запрос успешен: ${lang}, ${fmt}`);
                                return parsed.trim();
                            }
                        }
                    } catch (e) {
                        // Продолжаем попытки
                        continue;
                    }
                }
            }

            return null;
        } catch (error) {
            console.error('Ошибка прямого запроса:', error);
            return null;
        }
    }

    /**
     * Метод 3: Получение из UI YouTube (последний resort)
     */
    async function tryMethodUI() {
        try {
            // Ищем кнопку транскрипта с улучшенными селекторами
            const transcriptButtonSelectors = [
                'button[aria-label*="транскрипт" i]',
                'button[aria-label*="transcript" i]',
                'button[aria-label*="Show transcript" i]',
                'button[title*="транскрипт" i]',
                'button[title*="transcript" i]',
                'ytd-menu-renderer button[aria-label*="транскрипт" i]'
            ];

            let transcriptButton = null;
            for (const selector of transcriptButtonSelectors) {
                transcriptButton = document.querySelector(selector);
                if (transcriptButton) break;
            }

            if (transcriptButton) {
                // Проверяем, открыт ли уже транскрипт
                const transcriptPanel = document.querySelector('ytd-transcript-renderer');
                
                if (!transcriptPanel || transcriptPanel.style.display === 'none') {
                    // Кликаем, чтобы открыть
                    transcriptButton.click();
                    // Ждем появления элемента (вместо фиксированной задержки)
                    await waitForElement('ytd-transcript-segment-renderer', 3000);
                }

                // Извлекаем текст
                const transcriptElements = document.querySelectorAll('ytd-transcript-segment-renderer');
                if (transcriptElements.length > 0) {
                    const texts = [];
                    transcriptElements.forEach(el => {
                        const textEl = el.querySelector('.segment-text, yt-formatted-string, [class*="text"]');
                        if (textEl) {
                            const text = textEl.textContent?.trim();
                            if (text && !text.match(/^\d+:\d+$/)) { // Пропускаем временные метки
                                texts.push(text);
                            }
                        }
                    });
                    
                    if (texts.length > 0) {
                        return texts.join(' ');
                    }
                }
            }

            // Альтернативный метод: ищем уже открытый транскрипт
            const existingTranscript = document.querySelector('ytd-transcript-renderer');
            if (existingTranscript) {
                const segments = existingTranscript.querySelectorAll('ytd-transcript-segment-renderer');
                if (segments.length > 0) {
                    const texts = [];
                    segments.forEach(seg => {
                        const text = seg.textContent?.trim();
                        if (text && !text.match(/^\d+:\d+$/)) {
                            texts.push(text);
                        }
                    });
                    if (texts.length > 0) {
                        return texts.join(' ');
                    }
                }
            }

            return null;
        } catch (error) {
            console.error('Ошибка получения транскрипта из UI:', error);
            return null;
        }
    }

    /**
     * Ожидает появления элемента в DOM (вместо фиксированной задержки)
     */
    function waitForElement(selector, timeout = 5000) {
        return new Promise((resolve, reject) => {
            // Проверяем, есть ли уже элемент
            if (document.querySelector(selector)) {
                resolve();
                return;
            }

            const observer = new MutationObserver((mutations, obs) => {
                if (document.querySelector(selector)) {
                    obs.disconnect();
                    resolve();
                }
            });

            observer.observe(document.body, {
                childList: true,
                subtree: true
            });

            // Таймаут
            setTimeout(() => {
                observer.disconnect();
                reject(new Error('Таймаут ожидания элемента'));
            }, timeout);
        });
    }

    /**
     * Парсит JSON формат субтитров (json3)
     */
    function parseJSONSubtitles(jsonText) {
        try {
            const data = JSON.parse(jsonText);
            const texts = [];
            
            if (data.events && Array.isArray(data.events)) {
                for (const event of data.events) {
                    if (event.segs && Array.isArray(event.segs)) {
                        for (const seg of event.segs) {
                            if (seg.utf8) {
                                // Обрабатываем форматирование (удаляем теги)
                                const cleanText = seg.utf8.replace(/<[^>]+>/g, '').trim();
                                if (cleanText) {
                                    texts.push(cleanText);
                                }
                            }
                        }
                    }
                }
            }
            
            return texts.join(' ').trim();
        } catch (error) {
            console.error('Ошибка парсинга JSON субтитров:', error);
            return null;
        }
    }

    /**
     * Парсит XML субтитры (формат timedtext)
     */
    function parseXMLSubtitles(xmlText) {
        try {
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
            
            const parserError = xmlDoc.querySelector('parsererror');
            if (parserError) {
                throw new Error('Ошибка парсинга XML');
            }
            
            const textElements = xmlDoc.getElementsByTagName('text');
            const texts = [];
            
            for (let i = 0; i < textElements.length; i++) {
                const text = textElements[i].textContent?.trim();
                if (text && text.length > 0) {
                    // Удаляем HTML теги и форматирование
                    const cleanText = text.replace(/<[^>]+>/g, '').trim();
                    if (cleanText) {
                        texts.push(cleanText);
                    }
                }
            }
            
            return texts.join(' ').trim();
        } catch (error) {
            console.error('Ошибка парсинга XML:', error);
            return null;
        }
    }

    /**
     * Парсит VTT субтитры
     */
    function parseVTTSubtitles(vttText) {
        try {
            const lines = vttText.split('\n');
            const texts = [];
            
            for (const line of lines) {
                const trimmed = line.trim();
                
                if (!trimmed || 
                    trimmed.startsWith('WEBVTT') ||
                    trimmed.startsWith('STYLE') ||
                    trimmed.startsWith('NOTE') ||
                    trimmed.startsWith('::') ||
                    trimmed.includes('-->') ||
                    /^\d+$/.test(trimmed)) {
                    continue;
                }
                
                // Удаляем HTML теги и форматирование
                const cleanText = trimmed.replace(/<[^>]+>/g, '').trim();
                if (cleanText && cleanText.length > 0) {
                    texts.push(cleanText);
                }
            }
            
            return texts.join(' ').trim();
        } catch (error) {
            console.error('Ошибка парсинга VTT:', error);
            return null;
        }
    }

    /**
     * Извлекает ID видео из URL
     */
    function getVideoId() {
        const url = window.location.href;
        const patterns = [
            /(?:youtube\.com\/watch\?v=)([^&\n?#]+)/,
            /(?:youtu\.be\/)([^&\n?#]+)/,
            /(?:youtube\.com\/embed\/)([^&\n?#]+)/,
            /(?:youtube\.com\/v\/)([^&\n?#]+)/,
            /(?:youtube\.com\/shorts\/)([^&\n?#]+)/
        ];
        
        for (const pattern of patterns) {
            const match = url.match(pattern);
            if (match) {
                return match[1];
            }
        }
        
        return null;
    }

    /**
     * Получает информацию о видео
     */
    function getVideoInfo() {
        const videoId = getVideoId();
        
        let title = null;
        const titleSelectors = [
            'h1.ytd-watch-metadata yt-formatted-string',
            'h1.title yt-formatted-string',
            'h1.title',
            'meta[property="og:title"]',
            'title'
        ];
        
        for (const selector of titleSelectors) {
            const element = document.querySelector(selector);
            if (element) {
                title = element.textContent || element.content || element.innerText;
                if (title && title !== 'YouTube') {
                    break;
                }
            }
        }
        
        if (!title && window.ytInitialPlayerResponse) {
            title = window.ytInitialPlayerResponse?.videoDetails?.title;
        }
        
        return {
            videoId: videoId,
            title: title || 'Неизвестно',
            url: window.location.href
        };
    }
})();
