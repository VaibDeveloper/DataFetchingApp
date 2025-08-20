const express = require('express');
const fs = require('fs');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const DATA_FILE = './users.json';

// Utility to read JSON file
const readUsers = () => {
  if (!fs.existsSync(DATA_FILE)) return [];
  const data = fs.readFileSync(DATA_FILE);
  return JSON.parse(data);
};

// Utility to write JSON file
const writeUsers = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// ------------------ ROUTES ------------------ //

//Regex for Sign Up Validation
const nameRegex = /^[A-Za-z]+ [A-Za-z]+$/; // first and last name
const emailRegex = /^[^\s@]+@[^\s@]+\.[a-z]{2,3}$/; // simple email check
const phoneRegex = /^[0-9]{10}$/; // exactly 10 digits
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)\S{6,}$/; // at least 6 characters including 1 letter, 1 number



// 1. Sign Up
app.post('/signup', (req, res) => {
  const { fullName, email, phone, password, username, address } = req.body;

  // Backend validation
  if (!nameRegex.test(fullName)) {
    return res.status(400).json({ error: 'Full name must include first and last name' });
  }
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }
  if (!phoneRegex.test(phone)) {
    return res.status(400).json({ error: 'Phone number must be exactly 10 digits' });
  }
  if (!passwordRegex.test(password)) {
  return res.status(400).json({ error: 'Password must be ≥6 chars and include a letter & a number' });
}

  // Read users.json
  let users = readUsers();

  // Check duplicates
  if (users.find(user => user.email === email)) {
    return res.status(400).json({ error: 'Email already exists' });
  }
  if (users.find(user => user.username === username)) {
    return res.status(400).json({ error: 'Username already exists' });
  }

  // Save new user
  const newUser = { fullName, username, email, phone, password, address };
  users.push(newUser);
  writeUsers(users);

  res.status(201).json({ message: 'User registered successfully' });
});


// 2. Login
app.post('/login', (req, res) => {
  const { email, password } = req.body;

  const users = readUsers();

  const user = users.find(
    (user) => user.email === email && user.password === password
  );

  if (!user) {
    return res.status(401).json({ message: 'Invalid Email or Password' });
  }

  res.json({ message: 'Login Successful' });
});

// 3. Forgot Password
app.post('/forgot-password', (req, res) => {
  const { email, newPassword } = req.body;

  const users = readUsers();
  const userIndex = users.findIndex((user) => user.email === email);

  if (userIndex === -1) {
    return res.status(404).json({ message: 'Email Not Found' });
  }

  users[userIndex].password = newPassword;
  writeUsers(users);

  res.json({ message: 'Password Updated Successfully' });
});

// 4. Get All Users (Home Page)
app.get('/users', (req, res) => {
  const users = readUsers();
  res.json(users);
});

// --------------------------------------------- //

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
