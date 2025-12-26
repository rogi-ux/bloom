// Chatbot with Google Gemini API Integration

const GEMINI_API_KEY = 'AIzaSyBgqa-rqhwr1Y9jvasfZxRS4irOoTlGx3U';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';

// Website context for the chatbot
const WEBSITE_CONTEXT = `You are a helpful assistant for Bloom, a comprehensive women's health and motherhood tracking application. 

Bloom provides the following features:

1. **Menstrual Health & Period Tracker**
   - Cycle tracking with calendar views
   - Ovulation & fertility predictions
   - Smart period predictions
   - Symptom logging (PMS, cramps, mood changes)
   - Health insights and analytics

2. **Pregnancy Tracking**
   - Week-by-week pregnancy journey
   - EDD (Estimated Due Date) calculator
   - Trimester insights and guidance
   - Doctor visit reminders
   - Health check notifications
   - Pregnancy journal with photos and notes

3. **Baby Health & Development**
   - Growth charts (weight, height, head circumference)
   - Milestone tracking (first smile, first steps, etc.)
   - Vaccination schedule with reminders
   - Feeding & sleep logs
   - Diaper tracking
   - Wellness dashboard

4. **Mother Health Monitoring**
   - Vital signs tracking
   - Symptom monitoring
   - Postpartum recovery tracking
   - Health trends visualization

5. **Safety & Emergency Support**
   - One-tap emergency contacts
   - Nearby hospitals finder
   - Doctor access
   - Symptom checklists

Answer questions about these features, provide guidance, and help users navigate the Bloom application. Be warm, compassionate, and supportive in your responses.`;

let chatHistory = [];

// Initialize chatbot - try multiple initialization methods
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeChatbot);
} else {
    // DOM already loaded
    initializeChatbot();
}

// Also try after a short delay to ensure all elements are ready
setTimeout(initializeChatbot, 500);

let chatbotInitialized = false;

function initializeChatbot() {
    // Prevent multiple initializations
    if (chatbotInitialized) return;
    
    const chatButton = document.getElementById('chatbotButton');
    const chatWindow = document.getElementById('chatbotWindow');
    const closeChat = document.getElementById('closeChat');
    const sendButton = document.getElementById('sendMessage');
    const messageInput = document.getElementById('messageInput');

    if (!chatButton || !chatWindow) {
        // Elements not ready yet, try again later
        return;
    }

    // Mark as initialized
    chatbotInitialized = true;

    if (chatButton) {
        chatButton.addEventListener('click', toggleChat);
    }

    if (closeChat) {
        closeChat.addEventListener('click', toggleChat);
    }

    if (sendButton) {
        sendButton.addEventListener('click', sendMessage);
    }

    if (messageInput) {
        messageInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
    }

    // Add welcome message only if chat messages container is empty
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages && chatMessages.children.length === 0) {
        addMessage('bot', "Hello! 👋 I'm your Bloom assistant. I can help you with questions about menstrual health tracking, pregnancy, baby development, and all our features. How can I assist you today?");
    }
}

function toggleChat() {
    const chatWindow = document.getElementById('chatbotWindow');
    if (chatWindow) {
        chatWindow.classList.toggle('active');
        const messageInput = document.getElementById('messageInput');
        if (chatWindow.classList.contains('active') && messageInput) {
            setTimeout(() => messageInput.focus(), 100);
        }
    }
}

async function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const userMessage = messageInput?.value.trim();

    if (!userMessage) return;

    // Add user message to chat
    addMessage('user', userMessage);
    messageInput.value = '';

    // Show typing indicator
    const typingId = addTypingIndicator();

    try {
        // Call Gemini API
        const response = await callGeminiAPI(userMessage);
        
        // Remove typing indicator
        removeTypingIndicator(typingId);
        
        // Add bot response
        addMessage('bot', response);
    } catch (error) {
        console.error('Error:', error);
        removeTypingIndicator(typingId);
        
        // Try to provide a helpful fallback response
        const fallbackResponse = getFallbackResponse(userMessage);
        addMessage('bot', fallbackResponse);
    }
}

// Fallback response when API fails
function getFallbackResponse(userMessage) {
    const lowerMessage = userMessage.toLowerCase();
    
    // Check for common questions and provide helpful responses
    if (lowerMessage.includes('period') || lowerMessage.includes('menstrual') || lowerMessage.includes('cycle')) {
        return "I can help you with period tracking! Bloom allows you to track your menstrual cycle, predict your next period, log symptoms, and monitor your cycle patterns. You can use the Calendar page to start tracking your period and view predictions.";
    }
    
    if (lowerMessage.includes('pregnancy') || lowerMessage.includes('pregnant')) {
        return "For pregnancy tracking, Bloom provides week-by-week updates, EDD calculator, trimester insights, doctor visit reminders, and a pregnancy journal. Visit the Pregnancy page to get started!";
    }
    
    if (lowerMessage.includes('baby') || lowerMessage.includes('infant') || lowerMessage.includes('child')) {
        return "Bloom's Baby section helps you track your baby's growth charts (weight, height, head circumference), developmental milestones, vaccination schedule, feeding & sleep logs, and diaper changes. Check out the Baby page for all these features!";
    }
    
    if (lowerMessage.includes('feature') || lowerMessage.includes('what can') || lowerMessage.includes('help')) {
        return "Bloom offers comprehensive tracking for menstrual health, pregnancy, and baby development. We also provide mother health monitoring, safety features, nutrition guidance, and emotional support. Feel free to ask about any specific feature!";
    }
    
    return "I'm having trouble connecting to the AI service right now. However, I can tell you that Bloom offers:\n\n• Menstrual Health & Period Tracking\n• Pregnancy Tracking with week-by-week updates\n• Baby Health & Development tracking\n• Mother Health Monitoring\n• Safety & Emergency Support\n\nPlease try asking your question again, or browse our features directly on the website!";
}

async function callGeminiAPI(userMessage) {
    // Prepare the prompt with context
    const prompt = `${WEBSITE_CONTEXT}\n\nUser: ${userMessage}\n\nAssistant:`;

    try {
        // Use the correct Gemini API endpoint
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            })
        });

        if (!response.ok) {
            const errorData = await response.text();
            console.error('API Error Response:', errorData);
            throw new Error(`API error: ${response.status} - ${errorData}`);
        }

        const data = await response.json();
        
        if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
            const botResponse = data.candidates[0].content.parts[0].text;
            
            // Add to history
            chatHistory.push({
                role: 'user',
                parts: [{ text: userMessage }]
            });
            chatHistory.push({
                role: 'model',
                parts: [{ text: botResponse }]
            });

            return botResponse;
        } else {
            console.error('Unexpected API response:', data);
            throw new Error('Invalid response format from API');
        }
    } catch (error) {
        console.error('Gemini API Error:', error);
        // Return a helpful error message
        if (error.message.includes('API error')) {
            throw new Error('Unable to connect to the AI service. Please check your internet connection and try again.');
        }
        throw error;
    }
}

function addMessage(role, text) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}-message`;
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    messageContent.textContent = text;
    
    messageDiv.appendChild(messageContent);
    chatMessages.appendChild(messageDiv);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return null;

    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message typing-indicator';
    typingDiv.id = 'typing-indicator';
    
    const typingContent = document.createElement('div');
    typingContent.className = 'message-content';
    typingContent.innerHTML = '<span></span><span></span><span></span>';
    
    typingDiv.appendChild(typingContent);
    chatMessages.appendChild(typingDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;
    return 'typing-indicator';
}

function removeTypingIndicator(id) {
    const typingIndicator = document.getElementById(id);
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

