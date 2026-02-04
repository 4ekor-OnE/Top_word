// background.js
// Service Worker для обработки CORS и кэширования

// Кэш для результатов
const subtitleCache = new Map();
const MAX_CACHE_SIZE = 50;

// Обработка запросов от content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'fetchSubtitles') {
        fetchSubtitlesWithCache(request.url, request.videoId, request.language)
            .then(result => {
                sendResponse({ success: true, data: result });
            })
            .catch(error => {
                sendResponse({ success: false, error: error.message });
            });
        return true; // Асинхронный ответ
    }

    if (request.action === 'getLastResult') {
        // Возвращаем последний успешный результат
        chrome.storage.local.get(['lastAnalysis'], (result) => {
            sendResponse({ success: true, data: result.lastAnalysis || null });
        });
        return true;
    }

    if (request.action === 'saveResult') {
        // Сохраняем результат для восстановления при закрытии popup
        chrome.storage.local.set({ 
            lastAnalysis: request.data,
            lastAnalysisTime: Date.now()
        });
        sendResponse({ success: true });
        return true;
    }
});

// Загрузка субтитров с кэшированием
async function fetchSubtitlesWithCache(url, videoId, language) {
    // Ключ кэша включает videoId и язык
    const cacheKey = `${videoId}_${language}`;
    
    // Проверяем кэш в памяти
    if (subtitleCache.has(cacheKey)) {
        console.log('Используем кэш в памяти:', cacheKey);
        return subtitleCache.get(cacheKey);
    }

    // Проверяем кэш в storage
    const storageKey = `subtitle_${cacheKey}`;
    return new Promise((resolve, reject) => {
        chrome.storage.local.get([storageKey], (cached) => {
            if (cached[storageKey] && cached[storageKey].timestamp > Date.now() - 3600000) { // 1 час
                console.log('Используем кэш из storage:', cacheKey);
                subtitleCache.set(cacheKey, cached[storageKey].data);
                resolve(cached[storageKey].data);
                return;
            }

            // Загружаем с YouTube
            fetch(url, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Accept': '*/*',
                    'Referer': 'https://www.youtube.com/'
                }
            }).then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
                return response.text();
            }).then(text => {
                // Сохраняем в кэш
                const cacheData = { data: text, timestamp: Date.now() };
                subtitleCache.set(cacheKey, cacheData);
                
                // Ограничиваем размер кэша
                if (subtitleCache.size > MAX_CACHE_SIZE) {
                    const firstKey = subtitleCache.keys().next().value;
                    subtitleCache.delete(firstKey);
                }

                // Сохраняем в storage
                chrome.storage.local.set({ [storageKey]: cacheData }, () => {
                    resolve(text);
                });
            }).catch(error => {
                console.error('Ошибка загрузки субтитров:', error);
                reject(error);
            });
        });
    });
}

// Очистка старого кэша при запуске
chrome.runtime.onStartup.addListener(() => {
    chrome.storage.local.get(null, (items) => {
        const now = Date.now();
        const toDelete = [];
        
        for (const key in items) {
            if (key.startsWith('subtitle_')) {
                if (items[key].timestamp < now - 86400000) { // Старше 24 часов
                    toDelete.push(key);
                }
            }
        }
        
        if (toDelete.length > 0) {
            chrome.storage.local.remove(toDelete);
        }
    });
});

// Очистка при установке/обновлении
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.get(null, (items) => {
        const now = Date.now();
        const toDelete = [];
        
        for (const key in items) {
            if (key.startsWith('subtitle_')) {
                if (items[key].timestamp < now - 86400000) { // Старше 24 часов
                    toDelete.push(key);
                }
            }
        }
        
        if (toDelete.length > 0) {
            chrome.storage.local.remove(toDelete);
        }
    });
});
