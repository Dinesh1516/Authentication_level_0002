import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import bcrypt from "bcrypt";

const app = express();
const port = 3000;
const hashRounds = 10;


const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "ApplicationDB",
  password: "1516dinesh",
  port: 5432,
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.render("home.ejs");
});

app.get("/login", (req, res) => {
  res.render("login.ejs");
});

app.get("/register", (req, res) => {
  res.render("register.ejs");
});

app.post("/register", async (req, res) => {
  const email = req.body.username;
  const password = req.body.password;

  try {
    const checkResult = await db.query("SELECT * FROM users WHERE email = $1", [
      email
    ]);

    if (checkResult.rows.length > 0) {
      res.send("Email already exists. Try logging in.");
    } else {
      // const result = await db.query(
      //   "INSERT INTO users (email, password) VALUES ($1, $2)",
      //   [email, password]
      // );

      bcrypt.hash(password, hashRounds, async (err, hash) => {
        if (err) {
          console.error("Error hashing password:", err);
          res.send("Error in Hashig for registering user");
        }
        const result = await db.query(
        "INSERT INTO users (email, password) VALUES ($1, $2)",
        [email, hash]
      );
        console.log("User  ================> ", result);
    })

  }

  } catch (err) {
    console.log(err);
  }
});

app.post("/login", async (req, res) => {
  const email = req.body.username;
  const password = req.body.password;

  try {
    const result = await db.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    if (result.rows.length > 0) {
      console.log(result.rows);
      const user = result.rows[0];
      const storedPassword = user.password;
      //------------
      // Compare the provided password with the stored hashed password
      const isMatch = await bcrypt.compare(password, storedPassword);
      if (isMatch) {
        res.render("secrets.ejs");
      }
      //------------ 
      else {
        res.send("Invalid password");
      }
    } else {
      res.send("User not found");
    }
  } catch (err) {
    console.log(err);
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
