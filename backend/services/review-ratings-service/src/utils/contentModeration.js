// src/utils/contentModeration.js

// Bad words list
const profanityWords = [
    'fuck', 'shit', 'damn', 'hell', 'crap', 'ass', 'bitch', 'bastard',
    'dick', 'piss', 'cock', 'pussy', 'whore', 'slut'
];

const spamWords = [
    'spam', 'fake', 'scam', 'bot', 'promotion', 'click here', 'buy now',
    'limited offer', 'free download', 'visit website', 'subscribe'
];

const extremeNegativeWords = [
    'worst ever', 'terrible', 'awful', 'horrible', 'garbage', 'trash',
    'sucks', 'hate this', 'waste', 'disgusting'
];

// Detect profanity
function containsProfanity(text) {
    if (!text) return false;
    const lowerText = text.toLowerCase();
    
    for (const word of profanityWords) {
        const regex = new RegExp(`\\b${word}\\b`, 'i');
        if (regex.test(lowerText)) {
            return { found: true, word };
        }
    }
    return { found: false };
}

// Detect spam
function containsSpam(text) {
    if (!text) return false;
    const lowerText = text.toLowerCase();
    
    // Check spam words
    for (const word of spamWords) {
        if (lowerText.includes(word)) {
            return { found: true, word };
        }
    }
    
    // Check for URLs
    const urlRegex = /(https?:\/\/|www\.)/i;
    if (urlRegex.test(text)) {
        return { found: true, word: 'URL detected' };
    }
    
    // Check for excessive emojis (more than 10)
    const emojiCount = (text.match(/[\u{1F600}-\u{1F64F}]/gu) || []).length;
    if (emojiCount > 10) {
        return { found: true, word: 'Excessive emojis' };
    }
    
    return { found: false };
}

// Detect extreme negativity
function isExtremelyNegative(text) {
    if (!text) return false;
    const lowerText = text.toLowerCase();
    
    let negativeCount = 0;
    for (const phrase of extremeNegativeWords) {
        if (lowerText.includes(phrase)) {
            negativeCount++;
        }
    }
    
    // If multiple extreme negative words, flag it
    return negativeCount >= 2;
}

// Main moderation function
function moderateContent(text) {
    const result = {
        isBlocked: false,
        needsApproval: false,
        reason: null,
        severity: 'low'
    };
    
    if (!text || text.trim().length === 0) {
        return result; // Empty review is OK
    }
    
    // 1. Check profanity (AUTO-BLOCK)
    const profanityCheck = containsProfanity(text);
    if (profanityCheck.found) {
        result.isBlocked = true;
        result.reason = `Profanity detected: "${profanityCheck.word}"`;
        result.severity = 'high';
        return result;
    }
    
    // 2. Check spam (AUTO-BLOCK)
    const spamCheck = containsSpam(text);
    if (spamCheck.found) {
        result.isBlocked = true;
        result.reason = `Spam detected: ${spamCheck.word}`;
        result.severity = 'high';
        return result;
    }
    
    // 3. Check extreme negativity (NEEDS APPROVAL)
    if (isExtremelyNegative(text)) {
        result.needsApproval = true;
        result.reason = 'Extreme negativity detected';
        result.severity = 'medium';
        return result;
    }
    
    // 4. Check length
    const wordCount = text.trim().split(/\s+/).length;
    if (wordCount < 3) {
        result.needsApproval = true;
        result.reason = 'Review too short';
        result.severity = 'low';
        return result;
    }
    
    // 5. Check all caps (SHOUTING)
    if (text.length > 20 && text === text.toUpperCase()) {
        result.needsApproval = true;
        result.reason = 'Excessive caps lock';
        result.severity = 'low';
        return result;
    }
    
    // 6. Check repeated characters (aaaaaaa)
    const repeatedChars = /(.)\1{5,}/;
    if (repeatedChars.test(text)) {
        result.needsApproval = true;
        result.reason = 'Repeated characters detected';
        result.severity = 'low';
        return result;
    }
    
    return result; // Review is clean
}

module.exports = { moderateContent };