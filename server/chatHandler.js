let messages = [];

const initializeMessages = () => {
  messages = [];
};

const addMessage = (data) => {
  const message = {
    id: Date.now(),
    userId: data.userId,
    userName: data.userName,
    text: data.text,
    timestamp: new Date().toISOString()
  };

  messages.push(message);
  return message;
};

const getMessages = () => {
  return messages;
};

module.exports = {
  initializeMessages,
  addMessage,
  getMessages
};