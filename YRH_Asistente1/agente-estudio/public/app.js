const form = document.querySelector("form");
const question = document.querySelector("#question");
const conversation = document.querySelector(".conversation");
const sendButton = document.querySelector("#send-btn");
const clearButton = document.querySelector("#clear-btn");
const newChatButton = document.querySelector("#new-chat-btn");

// Botón "Borrar pregunta": Limpia únicamente el cuadro de texto y le devuelve el foco
clearButton.addEventListener("click", () => {
  question.value = "";
  question.focus();
});

// Botón "Nuevo chat": Limpia toda la pantalla/conversación por completo
newChatButton.addEventListener("click", () => {
  conversation.innerHTML = '<p class="welcome">¡Hola! Cuando conectemos el agente, aquí aparecerán las respuestas.</p>';
  question.value = "";
  question.focus();
});

form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const text = question.value.trim();
  if (!text) {
    question.focus();
    return;
  }

  // Si está el mensaje de bienvenida, lo quitamos al primer mensaje
  const welcomeMsg = conversation.querySelector(".welcome");
  if (welcomeMsg) {
    welcomeMsg.remove();
  }

  const userMessage = document.createElement("p");
  userMessage.className = "user-message";
  userMessage.textContent = text;
  conversation.appendChild(userMessage);

  const status = document.createElement("p");
  status.className = "status";
  status.setAttribute("role", "status");
  status.textContent = "Consultando el modelo local...";
  conversation.appendChild(status);

  conversation.scrollTop = conversation.scrollHeight;
  sendButton.disabled = true;

  try {
    const response = await fetch("chat.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: text })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "El servidor devolvió un error.");
    }

    status.remove();

    const assistantMessage = document.createElement("p");
    assistantMessage.className = "assistant-message";
    assistantMessage.textContent = data.reply;
    conversation.appendChild(assistantMessage);
    
    question.value = "";
    question.focus();
  } catch (error) {
    status.textContent = "No se pudo obtener respuesta: " + error.message;
  } finally {
    sendButton.disabled = false;
    conversation.scrollTop = conversation.scrollHeight;
  }
});