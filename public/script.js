const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const conversation = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to conversation history and display it
  conversation.push({ role: 'user', text: userMessage });
  appendMessage('user', userMessage);
  input.value = '';

  // Show a "thinking..." message while waiting for the response
  const thinkingMessage = appendMessage('bot', 'Gemini is thinking...');

  try {
    // Send the whole conversation to the backend
    const response = await fetch('/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation }),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.statusText}`);
    }

    const result = await response.json();

    // Remove the "thinking..." message
    thinkingMessage.remove();

    if (result.success) {
      // Add AI response to conversation history and display it
      conversation.push({ role: 'model', text: result.data });
      appendMessage('bot', result.data);
    } else {
      // Display an error message from the server
      appendMessage('bot error', `Error: ${result.message}`);
    }
  } catch (error) {
    // Handle network or other unexpected errors
    thinkingMessage.remove();
    appendMessage('bot error', `Sorry, an error occurred: ${error.message}`);
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  const senderType = sender.startsWith('bot') ? 'bot' : 'user';
  msg.classList.add('message-wrapper', `${senderType}-wrapper`);

  if (senderType === 'bot') {
    const avatar = document.createElement('img');
    avatar.classList.add('avatar');
    avatar.src = 'https://i.pinimg.com/736x/c7/96/0c/c7960cce52a8a750454bc0cf216ef1b9.jpg';
    avatar.alt = 'Bot Avatar';
    msg.appendChild(avatar);
  }

  const bubble = document.createElement('div');
  bubble.classList.add('message', sender);
  bubble.textContent = text;

  msg.appendChild(bubble);
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Return the element to allow its removal later
}
