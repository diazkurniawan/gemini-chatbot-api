const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const submitButton = form.querySelector('button[type="submit"]');

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  input.value = '';

  // Disable button
  submitButton.disabled = true;
  submitButton.style.cursor = 'not-allowed';

  const thinkingMsg = appendMessage('bot', 'Gemini is thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    if (!response.ok) {
      let errorMessage = 'Failed to get response from server.';
      try {
        const errorData = await response.json();
        if (errorData.error) {
          errorMessage = `Error: ${errorData.error}`;
        }
      } catch (jsonError) {
        console.error('Could not parse error response as JSON.', jsonError);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    const aiMessage = data.output;

    if (aiMessage) {
      thinkingMsg.textContent = aiMessage;
    } else {
      thinkingMsg.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error fetching chat response:', error);
    thinkingMsg.textContent = error.message || 'Failed to get response from server.';
  } finally {
    // Re-enable button
    submitButton.disabled = false;
    submitButton.style.cursor = 'pointer';
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}