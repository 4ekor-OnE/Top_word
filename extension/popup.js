// Основная логика popup окна расширения
// Использует constants.js для стоп-слов

// Стоп-слова для разных языков (legacy, используется только для других языков)
const STOP_WORDS = {
    russian: new Set([
        'и', 'в', 'не', 'что', 'он', 'на', 'я', 'со', 'как', 'а', 'то', 'все',
        'она', 'так', 'его', 'но', 'да', 'ты', 'к', 'у', 'же', 'вы', 'за',
        'бы', 'по', 'только', 'ее', 'мне', 'было', 'вот', 'от', 'меня', 'еще',
        'нет', 'о', 'из', 'ему', 'теперь', 'когда', 'даже', 'ну', 'вдруг',
        'ли', 'если', 'уже', 'или', 'ни', 'быть', 'был', 'него', 'до', 'вас',
        'ничего', 'опять', 'уж', 'вам', 'ведь', 'там', 'потом', 'себя',
        'ей', 'может', 'они', 'тут', 'где', 'есть', 'надо', 'ней', 'для', 'мы',
        'тебя', 'их', 'чем', 'была', 'сам', 'чтоб', 'без', 'будто', 'чего', 'раз',
        'тоже', 'себе', 'под', 'будет', 'ж', 'тогда', 'кто', 'этот', 'того',
        'потому', 'этого', 'какой', 'совсем', 'ним', 'здесь', 'этом', 'один',
        'почти', 'мой', 'тем', 'чтобы', 'нее', 'сейчас', 'были', 'куда', 'зачем',
        'всех', 'никогда', 'можно', 'при', 'наконец', 'два', 'об', 'другой',
        'хоть', 'после', 'над', 'больше', 'тот', 'через', 'эти', 'нас', 'про',
        'всего', 'них', 'какая', 'много', 'разве', 'три', 'эту', 'моя', 'впрочем',
        'хорошо', 'свою', 'этой', 'перед', 'иногда', 'лучше', 'чуть', 'том',
        'нельзя', 'такой', 'им', 'более', 'всегда', 'конечно', 'всю', 'между'
    ]),
    english: new Set([
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through', 'during',
        'i', 'you', 'he', 'she', 'it', 'we', 'they', 'is', 'are', 'was', 'were',
        'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
        'will', 'would', 'should', 'could', 'may', 'might', 'must', 'can',
        'this', 'that', 'these', 'those', 'what', 'which', 'who', 'whom',
        'where', 'when', 'why', 'how', 'all', 'each', 'every', 'both', 'few',
        'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only',
        'own', 'same', 'so', 'than', 'too', 'very', 's', 't', 'just', 'now'
    ]),
    spanish: new Set([
        'el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'ser', 'se', 'no',
        'haber', 'por', 'con', 'su', 'para', 'como', 'estar', 'tener', 'le',
        'lo', 'todo', 'pero', 'más', 'hacer', 'o', 'poder', 'decir', 'este',
        'ir', 'otro', 'ese', 'la', 'si', 'me', 'ya', 'ver', 'porque', 'dar',
        'cuando', 'él', 'muy', 'sin', 'vez', 'mucho', 'saber', 'qué', 'sobre',
        'mi', 'alguno', 'mismo', 'yo', 'también', 'hasta', 'año', 'dos', 'querer',
        'entre', 'así', 'primero', 'desde', 'grande', 'eso', 'ni', 'nos', 'llegar',
        'pasar', 'tiempo', 'ella', 'sí', 'día', 'uno', 'bien', 'poco', 'deber',
        'entonces', 'poner', 'cosa', 'tanto', 'hombre', 'parecer', 'nuestro',
        'tan', 'donde', 'ahora', 'parte', 'después', 'vida', 'quedar', 'siempre',
        'creer', 'hablar', 'llevar', 'dejar', 'nada', 'cada', 'seguir', 'menos',
        'nuevo', 'encontrar', 'algo', 'solo', 'mismo', 'ya', 'llegar', 'pasar'
    ]),
    french: new Set([
        'le', 'de', 'et', 'à', 'un', 'il', 'être', 'et', 'en', 'avoir', 'que',
        'pour', 'dans', 'ce', 'son', 'une', 'sur', 'avec', 'ne', 'se', 'pas',
        'tout', 'plus', 'par', 'grand', 'en', 'une', 'être', 'et', 'en', 'avoir',
        'que', 'pour', 'dans', 'ce', 'son', 'une', 'sur', 'avec', 'ne', 'se',
        'pas', 'tout', 'plus', 'par', 'grand', 'en', 'une', 'être', 'et'
    ]),
    german: new Set([
        'der', 'die', 'und', 'in', 'den', 'von', 'zu', 'das', 'mit', 'sich',
        'des', 'auf', 'für', 'ist', 'im', 'dem', 'nicht', 'ein', 'eine', 'als',
        'auch', 'es', 'an', 'werden', 'aus', 'er', 'hat', 'dass', 'sie', 'nach',
        'wird', 'bei', 'einer', 'um', 'am', 'sind', 'noch', 'wie', 'einem', 'über',
        'einen', 'so', 'zum', 'war', 'haben', 'nur', 'oder', 'aber', 'vor',
        'zur', 'bis', 'mehr', 'durch', 'man', 'sein', 'wurde', 'sei', 'in',
        'prozent', 'wurden', 'ab', 'kann', 'gegen', 'vom', 'können', 'schon',
        'wenn', 'habe', 'seine', 'mark', 'ihre', 'dann', 'unter', 'wir', 'soll',
        'ich', 'eines', 'es', 'jahr', 'zwei', 'jahren', 'diese', 'dieser', 'wieder',
        'keine', 'uhr', 'seiner', 'worden', 'und', 'will', 'zwischen', 'im', 'immer',
        'millionen', 'einmal', 'was', 'sagte'
    ]),
    italian: new Set([
        'il', 'di', 'che', 'e', 'la', 'a', 'per', 'è', 'in', 'un', 'sono',
        'le', 'si', 'lo', 'ha', 'ma', 'con', 'da', 'una', 'è', 'al', 'del',
        'gli', 'delle', 'i', 'come', 'anche', 'questo', 'dalla', 'così', 'nel',
        'più', 'questi', 'sua', 'o', 'senza', 'solo', 'anche', 'ancora', 'già',
        'tuttavia', 'quindi', 'però', 'mentre', 'quando', 'dove', 'perché', 'come',
        'quanto', 'tanto', 'molto', 'troppo', 'poco', 'tutto', 'tutti', 'ogni',
        'qualche', 'alcuni', 'nessuno', 'niente', 'nulla', 'qualcosa', 'chi',
        'che', 'cosa', 'quale', 'quali', 'quando', 'dove', 'perché', 'come'
    ])
};

// Глобальные переменные
let currentResults = null;
let currentVideoInfo = null;
let popupOpen = true;
let analysisTimeout = null;

// Отслеживание состояния popup
window.addEventListener('beforeunload', () => {
    popupOpen = false;
    if (analysisTimeout) {
        clearTimeout(analysisTimeout);
    }
});

// Инициализация при загрузке popup
document.addEventListener('DOMContentLoaded', () => {
    initializePopup();
    setupEventListeners();
    restoreLastAnalysis();
});

/**
 * Инициализация popup окна
 */
async function initializePopup() {
    try {
        popupOpen = true;
        
        // Получаем информацию о текущем видео
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tabs.length === 0 || !tabs[0].url.includes('youtube.com')) {
            showError('Откройте страницу YouTube видео для использования расширения');
            document.getElementById('analyzeBtn').disabled = true;
            return;
        }

        // Отправляем запрос content script для получения информации о видео
        chrome.tabs.sendMessage(tabs[0].id, { action: 'getVideoInfo' }, (response) => {
            if (chrome.runtime.lastError) {
                showError('Не удалось получить информацию о видео. Обновите страницу.');
                return;
            }

            if (response && response.success) {
                currentVideoInfo = response.data;
                updateVideoInfo(response.data);
            }
        });
    } catch (error) {
        console.error('Ошибка инициализации:', error);
    }
}

/**
 * Восстановление последнего анализа при открытии popup
 */
function restoreLastAnalysis() {
    chrome.storage.local.get(['lastAnalysis', 'lastAnalysisTime'], (result) => {
        if (result.lastAnalysis && result.lastAnalysisTime) {
            const timeDiff = Date.now() - result.lastAnalysisTime;
            // Показываем результат, если он не старше 5 минут
            if (timeDiff < 300000) {
                console.log('Восстанавливаем последний анализ');
                currentResults = result.lastAnalysis;
                currentVideoInfo = result.lastAnalysis.videoInfo;
                
                if (currentVideoInfo) {
                    updateVideoInfo(currentVideoInfo);
                }
                
                // Восстанавливаем настройки
                if (result.lastAnalysis.settings) {
                    const settings = result.lastAnalysis.settings;
                    document.getElementById('stopWordsToggle').checked = settings.useStopWords !== false;
                    document.getElementById('minWordLength').value = settings.minWordLength || 2;
                    document.getElementById('minFrequency').value = settings.minFrequency || 1;
                    document.getElementById('maxResults').value = settings.maxResults || 100;
                    document.getElementById('minWordLengthValue').textContent = settings.minWordLength || 2;
                    document.getElementById('minFrequencyValue').textContent = settings.minFrequency || 1;
                }
                
                if (result.lastAnalysis.analysis) {
                    displayResults(result.lastAnalysis.analysis, result.lastAnalysis.settings || {});
                } else if (result.lastAnalysis.wordFreq) {
                    // Legacy формат
                    displayResults({ results: Object.entries(result.lastAnalysis.wordFreq).map(([word, freq], i) => ({
                        rank: i + 1,
                        word,
                        frequency: freq,
                        percentage: '0%',
                        isStopWord: false
                    })), stats: { totalWords: 0, uniqueWords: Object.keys(result.lastAnalysis.wordFreq).length } }, {});
                }
                document.getElementById('resultsContainer').style.display = 'block';
            }
        }
    });
}

/**
 * Настройка обработчиков событий
 */
function setupEventListeners() {
    document.getElementById('analyzeBtn').addEventListener('click', handleAnalyze);
    document.getElementById('exportCsvBtn').addEventListener('click', () => exportResults('csv'));
    document.getElementById('exportTxtBtn').addEventListener('click', () => exportResults('txt'));
    
    // Настройки
    setupSettingsListeners();
}

/**
 * Настройка обработчиков для элементов настроек
 */
function setupSettingsListeners() {
    // Переключатель стоп-слов
    const stopWordsToggle = document.getElementById('stopWordsToggle');
    const modeLabel = document.getElementById('modeLabel');
    
    stopWordsToggle.addEventListener('change', (e) => {
        const useStopWords = e.target.checked;
        modeLabel.textContent = useStopWords ? 
            'Режим: без стоп-слов (рекомендуется)' : 
            'Режим: со всеми словами';
        
        // Сохраняем настройку
        chrome.storage.local.set({ useStopWords: useStopWords });
        
        // Если уже есть результаты - пересчитываем
        if (currentResults && currentResults.subtitles) {
            recalculateResults(useStopWords);
        }
    });
    
    // Слайдеры
    const minWordLength = document.getElementById('minWordLength');
    const minWordLengthValue = document.getElementById('minWordLengthValue');
    minWordLength.addEventListener('input', (e) => {
        minWordLengthValue.textContent = e.target.value;
    });
    
    const minFrequency = document.getElementById('minFrequency');
    const minFrequencyValue = document.getElementById('minFrequencyValue');
    minFrequency.addEventListener('input', (e) => {
        minFrequencyValue.textContent = e.target.value;
    });
    
    // Загружаем сохраненные настройки
    chrome.storage.local.get(['useStopWords', 'analysisSettings'], (result) => {
        const useStopWords = result.useStopWords !== false; // по умолчанию true
        stopWordsToggle.checked = useStopWords;
        modeLabel.textContent = useStopWords ? 
            'Режим: без стоп-слов (рекомендуется)' : 
            'Режим: со всеми словами';
        
        // Загружаем другие настройки
        if (result.analysisSettings) {
            const settings = result.analysisSettings;
            if (settings.minWordLength) {
                minWordLength.value = settings.minWordLength;
                minWordLengthValue.textContent = settings.minWordLength;
            }
            if (settings.minFrequency) {
                minFrequency.value = settings.minFrequency;
                minFrequencyValue.textContent = settings.minFrequency;
            }
            if (settings.maxResults) {
                document.getElementById('maxResults').value = settings.maxResults;
            }
        }
    });
}

/**
 * Пересчет результатов при изменении настроек
 */
function recalculateResults(useStopWords) {
    if (!currentResults || !currentResults.subtitles) return;
    
    const minWordLength = parseInt(document.getElementById('minWordLength').value);
    const minFrequency = parseInt(document.getElementById('minFrequency').value);
    const maxResults = parseInt(document.getElementById('maxResults').value);
    
    const settings = {
        useStopWords: useStopWords,
        minWordLength: minWordLength,
        minFrequency: minFrequency,
        maxResults: maxResults
    };
    
    const analysis = analyzeTextWithOptions(currentResults.subtitles, settings);
    
    currentResults.analysis = analysis;
    currentResults.settings = settings;
    
    displayResults(analysis, settings);
}

/**
 * Обновление информации о видео в UI
 */
function updateVideoInfo(videoInfo) {
    document.getElementById('videoTitle').textContent = videoInfo.title || 'Неизвестно';
    document.getElementById('status').textContent = 'Готов к анализу';
}

/**
 * Обработка нажатия кнопки анализа
 */
async function handleAnalyze() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const progressContainer = document.getElementById('progressContainer');
    const resultsContainer = document.getElementById('resultsContainer');
    const errorMessage = document.getElementById('errorMessage');

    // Скрываем предыдущие результаты и ошибки
    resultsContainer.style.display = 'none';
    errorMessage.style.display = 'none';

    // Блокируем кнопку
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = '⏳ Анализ...';
    popupOpen = true;

    // Показываем прогресс
    progressContainer.style.display = 'block';
    updateProgress(10, 'Получение субтитров...');

    try {
        // Получаем активную вкладку
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tabs.length === 0 || !tabs[0].url.includes('youtube.com')) {
            throw new Error('Откройте страницу YouTube видео');
        }

        // Таймаут для запроса
        analysisTimeout = setTimeout(() => {
            if (popupOpen) {
                showError('Превышено время ожидания. Попробуйте обновить страницу.');
                analyzeBtn.disabled = false;
                analyzeBtn.textContent = '🔍 Загрузить и проанализировать';
                progressContainer.style.display = 'none';
            }
        }, 30000); // 30 секунд

        // Отправляем запрос с обработкой закрытия popup
        chrome.tabs.sendMessage(tabs[0].id, { action: 'getSubtitles' }, async (response) => {
            clearTimeout(analysisTimeout);
            
            // Проверяем, не закрылся ли popup
            if (!popupOpen) {
                // Popup закрыт - сохраняем результат для следующего открытия
                if (response && response.success && response.data && response.data.text) {
                    const normalizedText = normalizeText(response.data.text);
                    const useStopWords = document.getElementById('stopWordsToggle').checked;
                    const minWordLength = parseInt(document.getElementById('minWordLength').value);
                    const minFrequency = parseInt(document.getElementById('minFrequency').value);
                    const maxResults = parseInt(document.getElementById('maxResults').value);
                    
                    const settings = {
                        useStopWords: useStopWords,
                        minWordLength: minWordLength,
                        minFrequency: minFrequency,
                        maxResults: maxResults
                    };
                    
                    const analysis = analyzeTextWithOptions(normalizedText, settings);
                    
                    if (analysis && analysis.results && analysis.results.length > 0) {
                        chrome.storage.local.set({
                            lastAnalysis: {
                                analysis: analysis,
                                subtitles: normalizedText,
                                videoInfo: currentVideoInfo,
                                settings: settings
                            },
                            lastAnalysisTime: Date.now()
                        });
                    }
                }
                return;
            }

            // Обработка ошибок
            if (chrome.runtime.lastError) {
                const errorMsg = chrome.runtime.lastError.message;
                console.error('Ошибка runtime:', errorMsg);
                
                if (errorMsg.includes('Could not establish connection') || 
                    errorMsg.includes('Receiving end does not exist')) {
                    showError('Расширение не может подключиться к странице. Обновите страницу YouTube (F5) и попробуйте снова.');
                } else {
                    showError(`Ошибка: ${errorMsg}. Обновите страницу и попробуйте снова.`);
                }
                
                analyzeBtn.disabled = false;
                analyzeBtn.textContent = '🔍 Загрузить и проанализировать';
                progressContainer.style.display = 'none';
                return;
            }

            if (!response) {
                showError('Не получен ответ от страницы. Убедитесь, что вы на странице видео YouTube.');
                analyzeBtn.disabled = false;
                analyzeBtn.textContent = '🔍 Загрузить и проанализировать';
                progressContainer.style.display = 'none';
                return;
            }

            if (!response.success) {
                const errorMsg = response?.error || 'Не удалось получить субтитры';
                showError(errorMsg);
                analyzeBtn.disabled = false;
                analyzeBtn.textContent = '🔍 Загрузить и проанализировать';
                progressContainer.style.display = 'none';
                return;
            }

            updateProgress(50, 'Обработка текста...');

            if (!response.data || !response.data.text) {
                showError('Получены пустые субтитры');
                analyzeBtn.disabled = false;
                analyzeBtn.textContent = '🔍 Загрузить и проанализировать';
                progressContainer.style.display = 'none';
                return;
            }

            const subtitleText = normalizeText(response.data.text); // Нормализация!
            console.log(`Получено ${subtitleText.length} символов субтитров`);

            updateProgress(50, 'Обработка текста...');

            // Получаем настройки
            const useStopWords = document.getElementById('stopWordsToggle').checked;
            const minWordLength = parseInt(document.getElementById('minWordLength').value);
            const minFrequency = parseInt(document.getElementById('minFrequency').value);
            const maxResults = parseInt(document.getElementById('maxResults').value);
            
            const settings = {
                useStopWords: useStopWords,
                minWordLength: minWordLength,
                minFrequency: minFrequency,
                maxResults: maxResults
            };
            
            // Сохраняем настройки
            chrome.storage.local.set({ 
                useStopWords: useStopWords,
                analysisSettings: settings 
            });
            
            // Предупреждение для больших значений
            if (maxResults > 10000) {
                updateProgress(50, `Обработка большого количества результатов (${maxResults.toLocaleString()})...`);
            }
            
            // Анализируем с настройками
            const analysis = analyzeTextWithOptions(subtitleText, settings);
            
            if (!analysis || !analysis.results || analysis.results.length === 0) {
                showError('После обработки не осталось слов. Попробуйте изменить настройки.');
                analyzeBtn.disabled = false;
                analyzeBtn.textContent = '🔍 Загрузить и проанализировать';
                progressContainer.style.display = 'none';
                return;
            }
            
            // Предупреждение о большом количестве результатов
            if (analysis.results.length > 10000) {
                console.warn(`Большое количество результатов: ${analysis.results.length}. Отображение может занять время.`);
            }

            updateProgress(80, 'Формирование результатов...');

            // Сохраняем результаты
            currentResults = {
                analysis: analysis,
                subtitles: subtitleText,
                videoInfo: currentVideoInfo,
                settings: settings
            };

            // Сохраняем в storage для восстановления
            chrome.storage.local.set({
                lastAnalysis: currentResults,
                lastAnalysisTime: Date.now()
            });

            // Отображаем результаты
            displayResults(analysis, settings);

            updateProgress(100, 'Готово!');
            
            setTimeout(() => {
                progressContainer.style.display = 'none';
            }, 1000);

            analyzeBtn.disabled = false;
            analyzeBtn.textContent = '🔍 Загрузить и проанализировать';
        });
    } catch (error) {
        clearTimeout(analysisTimeout);
        showError(error.message);
        progressContainer.style.display = 'none';
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = '🔍 Загрузить и проанализировать';
    }
}

/**
 * Нормализация текста субтитров
 */
function normalizeText(text) {
    if (!text) return '';
    
    // 1. Удаление временных меток: [00:15] или 00:15
    text = text.replace(/\[\d+:\d+\]|\d+:\d+/g, '');
    
    // 2. Склеивание разрывов строк: "При-\nвет" → "Привет"
    text = text.replace(/(\w+)-\s*\n\s*(\w+)/g, '$1$2');
    
    // 3. Удаление служебных команд VTT
    text = text.replace(/WEBVTT|STYLE|NOTE|::/g, '');
    
    // 4. Декодирование HTML entities
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    text = textarea.value;
    
    // 5. Удаление дублирующихся пробелов
    text = text.replace(/\s+/g, ' ').trim();
    
    return text;
}

/**
 * Анализ текста с настройками
 */
function analyzeTextWithOptions(text, options = {}) {
    const {
        useStopWords = true,      // Фильтровать стоп-слова
        minWordLength = 2,        // Минимальная длина слова
        minFrequency = 1,         // Минимальная частота
        maxResults = 100          // Максимум результатов
    } = options;
    
    // 1. Очистка текста
    let cleaned = text
        .toLowerCase()
        .replace(/<[^>]+>/g, '') // Удаление HTML тегов
        .replace(/[^\w\s]/g, ' ') // Удаление знаков препинания
        .replace(/\s+/g, ' ') // Нормализация пробелов
        .trim();

    // 2. Разбивка на слова
    const words = cleaned.split(/\s+/);

    // 3. Фильтрация по длине и латинице
    const filteredWords = words.filter(word => {
        return word.length >= minWordLength &&
               word.match(/^[a-z]+$/i); // Только английские буквы
    });

    // 4. Подсчет сырой частоты (без фильтрации стоп-слов)
    const rawFreq = {};
    filteredWords.forEach(word => {
        rawFreq[word] = (rawFreq[word] || 0) + 1;
    });
    
    const totalWords = filteredWords.length;

    // 5. Если НЕ нужны стоп-слова - возвращаем как есть
    let finalFreq = rawFreq;
    let removedStopWords = 0;
    
    if (useStopWords) {
        // Фильтрация стоп-слов
        finalFreq = {};
        Object.entries(rawFreq).forEach(([word, count]) => {
            if (!ENGLISH_STOP_WORDS.has(word.toLowerCase())) {
                finalFreq[word] = count;
            } else {
                removedStopWords += count;
            }
        });
    }

    // 6. Фильтрация по минимальной частоте
    const filteredByFreq = Object.entries(finalFreq)
        .filter(([_, count]) => count >= minFrequency);

    // 7. Сортировка
    const sorted = filteredByFreq
        .sort((a, b) => {
            if (b[1] !== a[1]) return b[1] - a[1];
            return a[0].localeCompare(b[0]);
        })
        .slice(0, maxResults);

    // 8. Формирование результатов с процентами
    const results = sorted.map(([word, frequency], index) => ({
        rank: index + 1,
        word,
        frequency,
        percentage: totalWords > 0 ? ((frequency / totalWords) * 100).toFixed(2) + '%' : '0%',
        isStopWord: !useStopWords && ENGLISH_STOP_WORDS.has(word.toLowerCase())
    }));

    return {
        results: results,
        stats: {
            totalWords: totalWords,
            filteredWords: useStopWords ? totalWords - removedStopWords : totalWords,
            uniqueWords: sorted.length,
            removedStopWords: removedStopWords,
            mostFrequent: sorted[0]?.[1] || 0,
            leastFrequent: sorted[sorted.length - 1]?.[1] || 0
        }
    };
}

/**
 * Legacy функция для обратной совместимости
 */
function analyzeText(text, language) {
    const result = analyzeTextWithOptions(text, {
        useStopWords: false,
        minWordLength: 1,
        minFrequency: 1,
        maxResults: 1000
    });
    
    // Преобразуем в старый формат
    const wordFreq = {};
    result.results.forEach(item => {
        wordFreq[item.word] = item.frequency;
    });
    
    return wordFreq;
}

/**
 * Отображение результатов в таблице
 */
function displayResults(analysis, settings = {}) {
    const resultsContainer = document.getElementById('resultsContainer');
    const resultsBody = document.getElementById('resultsBody');
    const stats = document.getElementById('stats');
    const percentHeader = document.getElementById('percentHeader');

    // Очищаем предыдущие результаты
    resultsBody.innerHTML = '';

    if (!analysis || !analysis.results) {
        return;
    }

    const { useStopWords = true } = settings;

    // Обновляем статистику
    stats.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 4px;">
            <span>Уникальных слов: <strong>${analysis.stats.uniqueWords.toLocaleString()}</strong></span>
            <span>Всего слов: <strong>${analysis.stats.totalWords.toLocaleString()}</strong></span>
            ${useStopWords && analysis.stats.removedStopWords > 0 ? 
                `<span style="color: #6c757d; font-size: 12px;">Удалено стоп-слов: ${analysis.stats.removedStopWords.toLocaleString()}</span>` : ''}
        </div>
    `;

    // Показываем/скрываем колонку с процентами
    if (useStopWords) {
        percentHeader.style.display = 'none';
    } else {
        percentHeader.style.display = '';
    }

    // Заполняем таблицу
    // Для больших списков используем оптимизированный подход
    const resultsCount = analysis.results.length;
    const useVirtualization = resultsCount > 10000;
    
    if (useVirtualization) {
        // Для очень больших списков показываем только первые 10000 в DOM
        // Остальные будут доступны через прокрутку, но не все сразу в DOM
        const displayLimit = 10000;
        const fragment = document.createDocumentFragment();
        
        analysis.results.slice(0, displayLimit).forEach((item) => {
            const row = createResultRow(item, analysis.stats, useStopWords);
            fragment.appendChild(row);
        });
        
        resultsBody.appendChild(fragment);
        
        // Показываем предупреждение
        const warning = document.createElement('div');
        warning.style.cssText = 'padding: 10px; background: #fff3cd; border: 1px solid #ffc107; border-radius: 4px; margin: 10px 0; font-size: 12px; color: #856404;';
        warning.textContent = `⚠️ Показано ${displayLimit.toLocaleString()} из ${resultsCount.toLocaleString()} результатов. Используйте экспорт для полного списка.`;
        resultsContainer.insertBefore(warning, resultsContainer.querySelector('.table-container'));
    } else {
        // Для обычных списков создаем все строки
        const fragment = document.createDocumentFragment();
        
        analysis.results.forEach((item) => {
            const row = createResultRow(item, analysis.stats, useStopWords);
            fragment.appendChild(row);
        });
        
        resultsBody.appendChild(fragment);
    }
}

/**
 * Создает строку результата для таблицы
 */
function createResultRow(item, stats, useStopWords) {
    const row = document.createElement('tr');
    
    // Определяем класс для частоты
    let freqClass = 'low-frequency';
    if (stats.mostFrequent > 0) {
        const ratio = item.frequency / stats.mostFrequent;
        if (ratio > 0.7) {
            freqClass = 'high-frequency';
        } else if (ratio > 0.3) {
            freqClass = 'medium-frequency';
        }
    }
    
    // Определяем, является ли слово стоп-словом
    const isStopWordClass = item.isStopWord ? 'stop-word' : '';
    
    const percentCell = useStopWords ? '' : `<td>${item.percentage}</td>`;
    
    row.innerHTML = `
        <td>${item.rank}</td>
        <td class="${isStopWordClass}">${escapeHtml(item.word)}</td>
        <td class="${freqClass}">${item.frequency}</td>
        ${percentCell}
    `;
    
    // Добавляем подсказку для стоп-слов
    if (item.isStopWord) {
        row.title = 'Это стоп-слово. В режиме без стоп-слов оно было бы удалено.';
    }
    
    return row;

    // Показываем результаты
    resultsContainer.style.display = 'block';
}

/**
 * Обновление индикатора прогресса
 */
function updateProgress(percent, text) {
    document.getElementById('progressFill').style.width = percent + '%';
    document.getElementById('progressText').textContent = text || percent + '%';
}

/**
 * Показать сообщение об ошибке
 */
function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = '❌ ' + message;
    errorMessage.style.display = 'block';
}

/**
 * Экспорт результатов
 */
function exportResults(format) {
    if (!currentResults) {
        showError('Нет данных для экспорта');
        return;
    }

    const { analysis, videoInfo, settings } = currentResults;
    
    if (!analysis || !analysis.results) {
        showError('Нет данных для экспорта');
        return;
    }
    
    const useStopWords = settings?.useStopWords !== false;

    let content = '';
    let filename = '';
    let mimeType = '';

    if (format === 'csv') {
        // CSV формат
        content = `# Анализ субтитров YouTube\n`;
        content += `# Дата: ${new Date().toLocaleString('ru-RU')}\n`;
        content += `# Видео: ${videoInfo.title}\n`;
        content += `# Видео ID: ${videoInfo.videoId}\n`;
        content += `# Режим: ${useStopWords ? 'Без стоп-слов' : 'Со всеми словами'}\n`;
        if (settings) {
            content += `# Настройки: minLength=${settings.minWordLength}, minFreq=${settings.minFrequency}, maxResults=${settings.maxResults}\n`;
        }
        content += `Ранг,Слово,Частота,Процент,Стоп-слово\n`;
        
        analysis.results.forEach(item => {
            content += `${item.rank},"${item.word}",${item.frequency},${item.percentage},${item.isStopWord ? 'Да' : 'Нет'}\n`;
        });
        
        filename = `youtube_analysis_${videoInfo.videoId}_${Date.now()}.csv`;
        mimeType = 'text/csv;charset=utf-8;';
    } else {
        // TXT формат
        content = 'YouTube Subtitle Analysis Results\n';
        content += '='.repeat(50) + '\n\n';
        content += `Видео: ${videoInfo.title}\n`;
        content += `Видео ID: ${videoInfo.videoId}\n`;
        content += `Язык субтитров: English\n`;
        content += `Режим: ${useStopWords ? 'Без стоп-слов' : 'Со всеми словами'}\n`;
        if (settings) {
            content += `Настройки: minLength=${settings.minWordLength}, minFreq=${settings.minFrequency}, maxResults=${settings.maxResults}\n`;
        }
        content += `Дата анализа: ${new Date().toLocaleString('ru-RU')}\n`;
        content += `Всего уникальных слов: ${analysis.stats.uniqueWords}\n`;
        content += `Всего слов: ${analysis.stats.totalWords}\n`;
        if (useStopWords && analysis.stats.removedStopWords > 0) {
            content += `Удалено стоп-слов: ${analysis.stats.removedStopWords}\n`;
        }
        content += '\n';
        content += '-'.repeat(60) + '\n';
        if (useStopWords) {
            content += `${'Ранг'.padEnd(6)} ${'Слово'.padEnd(35)} ${'Частота'.padStart(10)}\n`;
        } else {
            content += `${'Ранг'.padEnd(6)} ${'Слово'.padEnd(30)} ${'Частота'.padStart(10)} ${'Процент'.padStart(10)}\n`;
        }
        content += '-'.repeat(60) + '\n';
        
        analysis.results.forEach(item => {
            if (useStopWords) {
                content += `${item.rank.toString().padEnd(6)} ${item.word.padEnd(35)} ${item.frequency.toString().padStart(10)}\n`;
            } else {
                content += `${item.rank.toString().padEnd(6)} ${item.word.padEnd(30)} ${item.frequency.toString().padStart(10)} ${item.percentage.padStart(10)}\n`;
            }
        });
        
        filename = `youtube_analysis_${videoInfo.videoId}_${Date.now()}.txt`;
        mimeType = 'text/plain;charset=utf-8;';
    }

    // Создаем blob и скачиваем
    const blob = new Blob(['\ufeff' + content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

/**
 * Экранирование HTML
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
