// constants.js
// Полный список английских стоп-слов (250+ слов)

const ENGLISH_STOP_WORDS = new Set([
    // === АРТИКЛИ (3) ===
    'a', 'an', 'the',
    
    // === СОЮЗЫ (25) ===
    'and', 'or', 'but', 'nor', 'so', 'yet', 'for',
    'after', 'although', 'as', 'because', 'before',
    'if', 'once', 'since', 'than', 'that', 'though',
    'till', 'unless', 'until', 'when', 'where', 'whether', 'while',
    
    // === ПРЕДЛОГИ (50) ===
    'aboard', 'about', 'above', 'across', 'after', 'against',
    'along', 'amid', 'among', 'around', 'as', 'at',
    'before', 'behind', 'below', 'beneath', 'beside', 'between',
    'beyond', 'by', 'concerning', 'considering', 'despite', 'down',
    'during', 'except', 'excluding', 'following', 'for', 'from',
    'in', 'inside', 'into', 'like', 'minus', 'near',
    'of', 'off', 'on', 'onto', 'opposite', 'out',
    'outside', 'over', 'past', 'per', 'plus', 'regarding',
    'round', 'save', 'since', 'than', 'through', 'to',
    'toward', 'towards', 'under', 'underneath', 'unlike', 'until',
    'up', 'upon', 'versus', 'via', 'with', 'within', 'without',
    
    // === МЕСТОИМЕНИЯ (40) ===
    'i', 'me', 'my', 'mine', 'myself',
    'you', 'your', 'yours', 'yourself', 'yourselves',
    'he', 'him', 'his', 'himself',
    'she', 'her', 'hers', 'herself',
    'it', 'its', 'itself',
    'we', 'us', 'our', 'ours', 'ourselves',
    'they', 'them', 'their', 'theirs', 'themselves',
    'this', 'that', 'these', 'those',
    'what', 'which', 'who', 'whom', 'whose',
    
    // === ВСПОМОГАТЕЛЬНЫЕ ГЛАГОЛЫ (30) ===
    'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'having',
    'do', 'does', 'did', 'doing',
    'will', 'would', 'shall', 'should',
    'can', 'could', 'may', 'might', 'must', 'ought',
    
    // === МОДАЛЬНЫЕ СЛОВА (20) ===
    'actually', 'basically', 'certainly', 'clearly', 'definitely',
    'easily', 'essentially', 'generally', 'normally', 'obviously',
    'possibly', 'probably', 'quite', 'really', 'simply',
    'surely', 'totally', 'truly', 'usually', 'virtually',
    
    // === НАРЕЧИЯ МЕРЫ И СТЕПЕНИ (15) ===
    'almost', 'also', 'always', 'enough', 'even',
    'ever', 'just', 'merely', 'nearly', 'never',
    'only', 'quite', 'rather', 'so', 'too', 'very',
    
    // === ДРУГИЕ ЧАСТОТНЫЕ (30) ===
    'again', 'already', 'anyway', 'besides', 'consequently',
    'else', 'elsewhere', 'equally', 'further', 'furthermore',
    'hence', 'however', 'incidentally', 'indeed', 'instead',
    'likewise', 'meanwhile', 'moreover', 'namely', 'nevertheless',
    'next', 'nonetheless', 'now', 'otherwise', 'similarly',
    'still', 'then', 'thereafter', 'therefore', 'thus',
    
    // === МЕЖДОМЕТИЯ И ЗАПОЛНИТЕЛИ (15) ===
    'ah', 'aha', 'alas', 'aw', 'eh',
    'er', 'hmm', 'oh', 'ok', 'okay',
    'oops', 'ouch', 'uh', 'um', 'well',
    
    // === ЧИСЛИТЕЛЬНЫЕ И КОЛИЧЕСТВЕННЫЕ (20) ===
    'all', 'another', 'any', 'anybody', 'anyone', 'anything',
    'both', 'each', 'either', 'everybody', 'everyone', 'everything',
    'few', 'many', 'most', 'much', 'neither', 'none',
    'nothing', 'one', 'other', 'others', 'several', 'some',
    'somebody', 'someone', 'something', 'such',
    
    // === ЧАСТЫЕ ГЛАГОЛЫ БЕЗ СМЫСЛА (20) ===
    'appear', 'become', 'come', 'get', 'give', 'go',
    'keep', 'know', 'let', 'look', 'make', 'put',
    'say', 'see', 'seem', 'take', 'tell', 'think', 'try', 'use'
]);

// Всего: ~268 слов
