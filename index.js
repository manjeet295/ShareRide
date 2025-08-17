import express from "express";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";

const app = express();
const PORT = 3002;

// __dirname setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public"))); // serve static files

// Path to users.json
const usersFile = path.join(__dirname, "data", "users.json");

// Ensure data dir + file
if (!fs.existsSync(path.join(__dirname, "data"))) fs.mkdirSync(path.join(__dirname, "data"));
if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, "[]", "utf-8");

// ===== Helper functions =====
async function readUsers() {
  try {
    const data = await fs.promises.readFile(usersFile, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeUsers(users) {
  await fs.promises.writeFile(usersFile, JSON.stringify(users, null, 2), "utf-8");
}

// ===================== ROUTES ===================== //

// Home page
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "home.html")));

// Register
app.post("/register", async (req, res) => {
  const { name, email, phone, password } = req.body;

  try {
    let users = await readUsers();
    const existingUser = users.find(u => u.email === email);
    if (existingUser) return res.json({ success: false, error: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = { id: Date.now(), name, email, phone, password: hashedPassword };
    users.push(newUser);
    await writeUsers(users);

    res.json({ success: true, message: "User registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const users = await readUsers();
    const user = users.find(u => u.email === email);
    if(!user){
        return res.send("Invalid email or password");
    }

    const validPass = await bcrypt.compare(password, user.password);
    if(!validPass) return res.send("Invalid email or password");

    const token = jwt.sign(
      { id: user.id, name: user.name },
      "jwt_secret_here",
      { expiresIn: "1d" }
    );

    res.cookie("token", token, { maxAge: 24 * 60 * 60 * 1000, httpOnly: false });

    res.redirect("/home.html");
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

app.get("/me", (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: "Not logged in" });

  try {
    const payload = jwt.verify(token, "jwt_secret_here");
    res.json({ name: payload.name });
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
});


app.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/home.html");
});

app.listen(PORT, () => {
  console.log(`server running at http://localhost:${PORT}`);
});
