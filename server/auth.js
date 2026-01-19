const bcrypt = require('bcryptjs');

let users = [];

const initializeUsers = () => {
  // Создаем двух пользователей с хешированными паролями
  const salt = bcrypt.genSaltSync(10);

  users = [
    {
      id: 1,
      email: 'user1@mail.com',
      password: bcrypt.hashSync('123456', salt),
      name: 'User One'
    },
    {
      id: 2,
      email: 'user2@mail.com',
      password: bcrypt.hashSync('123456', salt),
      name: 'User Two'
    }
  ];
};

const authenticateUser = (email, password) => {
  const user = users.find(u => u.email === email);

  if (user && bcrypt.compareSync(password, user.password)) {
    return {
      id: user.id,
      email: user.email,
      name: user.name
    };
  }
  return null;
};

const getUserById = (id) => {
  const user = users.find(u => u.id === id);
  if (user) {
    return {
      id: user.id,
      email: user.email,
      name: user.name
    };
  }
  return null;
};

const getAllUsers = () => {
  return users.map(user => ({
    id: user.id,
    email: user.email,
    name: user.name
  }));
};

module.exports = {
  initializeUsers,
  authenticateUser,
  getUserById,
  getAllUsers
};