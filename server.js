import express from "express";
import "dotenv/config";
import path from "path";
import mysql from "mysql2/promise";
import multer from "multer";
import bcrypt from "bcrypt";
import session from "express-session";
import MySQLStoreFactory from "express-mysql-session";

const app = express();
const PORT = process.env.PORT ?? 4000;
const __dirname = import.meta.dirname;
const isVercel = Boolean(process.env.VERCEL);

function buildDbConfig() {
  if (process.env.DATABASE_URL) {
    const dbUrl = new URL(process.env.DATABASE_URL);
    const sslMode = dbUrl.searchParams.get("ssl-mode");
    const useSsl =
      sslMode === "REQUIRED" ||
      sslMode === "VERIFY_CA" ||
      sslMode === "VERIFY_IDENTITY" ||
      process.env.DB_SSL === "true";

    return {
      host: dbUrl.hostname,
      port: Number(dbUrl.port) || 3306,
      user: decodeURIComponent(dbUrl.username),
      password: decodeURIComponent(dbUrl.password),
      database: dbUrl.pathname.replace(/^\//, ""),
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    };
  }

  return {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  };
}

const connection = mysql.createPool(buildDbConfig());

const MySQLStore = MySQLStoreFactory(session);
const sessionStore = new MySQLStore(
  {
    createDatabaseTable: true,
  },
  connection,
);

app.set("trust proxy", 1);
app.use(express.static(path.join(__dirname, "public")));
app.use(
  session({
    secret: process.env.SESSION_SECRET || "fallback-dev-secret",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: "auto",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  }),
);
const upload = multer();

app.get("/register", (req, res) => {
  if (req.session.uid) {
    return res.sendFile(path.join(__dirname, "views/index.html"));
  }
  res.sendFile(path.join(__dirname, "views/register.html"));
});

app.get("/", (req, res) => {
  if (req.session.uid) {
    res.sendFile(path.join(__dirname, "views/index.html"));
  } else {
    res.sendFile(path.join(__dirname, "views/login.html"));
  }
});

app.get("/profile", (req, res) => {
  if (req.session.uid) {
    res.sendFile(path.join(__dirname, "views/profile.html"));
  } else {
    res.sendFile(path.join(__dirname, "views/login.html"));
  }
});

app.get("/login", (req, res) => {
  if (req.session.uid) {
    return res.sendFile(path.join(__dirname, "views/index.html"));
  }
  res.sendFile(path.join(__dirname, "views/login.html"));
});

app.get("/logout", (req, res) => {
  res.clearCookie("connect.sid");
  req.session.destroy((err) => {
    if (!err) {
      res.json({ success: true });
    } else {
      res.json({ success: false });
    }
  });
});

app.get("/delete-account", async (req, res) => {
  if (req.session.uid) {
    try {
      const id = req.session.uid;
      await connection.query("delete from Users where id = ?", [id]);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting the account", error.message);
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.post("/api/register", upload.none(), async (req, res) => {
  let { fname, username, email, password, bio } = req.body;
  let fields = [fname, username, email, password, bio];
  fields = fields.map((value) =>
    typeof value === "string" ? value.trim() : value,
  );
  [fname, username, email, password, bio] = fields;
  password = await bcrypt.hash(password, 10);

  if (!fname || !username || !email || !password) {
    return res.json({ success: false, message: "please fill all fields" });
  }

  try {
    await connection.query(
      "insert into Users(fname, username, email, password, bio) values(?, ?, ?, ?, ?)",
      [fname, username, email, password, bio],
    );
    return res.json({ success: true, message: "Successfully Registered!" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      const message = error.message;

      if (message.includes("Users.email")) {
        return res.json({
          success: false,
          message: "Email is already registered.",
        });
      }

      if (message.includes("Users.username")) {
        return res.json({ success: false, message: "Username is taken." });
      }
    }

    console.error("Database error", error.message);
    return res.json({ success: false, message: "Something went wrong." });
  }
});

app.get("/api/search-user/:string", async (req, res) => {
  if (req.session.uid) {
    try {
      const string = req.params.string;
      const [result] = await connection.query(
        `select * from Users where fname like ? or username like ?`,
        [`%${string}%`, `%${string}%`],
      );
      res.json({ success: true, data: result });
    } catch (error) {
      console.error("Searching failed: ", error.message);
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.post("/api/login", upload.none(), async (req, res) => {
  let { username, password } = req.body;
  username = username.trim();

  try {
    const [result] = await connection.query(
      "select * from Users where username = ?",
      [username],
    );

    if (result.length === 0) {
      return res.json({
        success: false,
        message: "Invalid username or password.",
      });
    }
    const user = result[0];
    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      return res.json({
        success: false,
        message: "Invalid username or password.",
      });
    }

    req.session.uid = user.id;
    req.session.fname = user.fname;
    req.session.username = user.username;
    req.session.email = user.email;
    req.session.password = user.password;
    req.session.bio = user.bio;
    req.session.date_joined = user.date_joined;

    req.session.save((error) => {
      if (!error) {
        return res.json({ success: true });
      } else {
        console.error("Session error: ", error.message);
        return res
          .status(500)
          .json({ success: false, message: "Failed to save session." });
      }
    });
  } catch (error) {
    console.error("Error: ", error.message);
    return res
      .status(500)
      .json({ success: false, message: "Something went wrong." });
  }
});

app.get("/api/get-posts/:target", async (req, res) => {
  if (req.session.uid) {
    const loggedUserId = req.session.uid;
    const target = req.params.target;
    const userId =
      target == "all" || target == "current" ? loggedUserId : target;
    let followerList = [null];

    try {
      const [followerResult] = await connection.query(
        "select followed_user_id from Followers where follower_id = ?",
        [userId],
      );
      if (followerResult.length > 0) {
        followerList = [];
        followerResult.forEach((element) => {
          followerList.push(element.followed_user_id);
        });
      }

      const queryAllPosts = `select
          Posts.id,
          Posts.user_id,
          Users.fname,
          Posts.post_content, 
          Posts.post_time,
          
          (
            select count(*)
            from Likes
            where Likes.post_id = Posts.id
          ) as like_count,

          (
            select count(*)
            from Comments
            where Comments.post_id = Posts.id
          ) as comment_count,

          (
            select count(*)
            from Likes
            where Likes.user_id = ? and Likes.post_id = Posts.id
          ) as has_logged_in_user_liked

        from Posts
        join Users on Posts.user_id = Users.id
        order by
          case
            when Posts.user_id = ? then 0
            when Posts.user_id in (?) then 1
            else 2
          end asc,
          Posts.post_time DESC
        `;

      const queryUserPosts = `select 
          Posts.id,
          Posts.user_id,
          Users.fname,
          Posts.post_content, 
          Posts.post_time,
          
          (
            select count(*)
            from Likes
            where Likes.post_id = Posts.id
          ) as like_count,

          (
            select count(*)
            from Comments
            where Comments.post_id = Posts.id
          ) as comment_count,

          (
            select count(*)
            from Likes
            where Likes.user_id = ? and Likes.post_id = Posts.id
          ) as has_logged_in_user_liked

        from Posts
        join Users on Posts.user_id = Users.id
        where Posts.user_id = ?
        order by Posts.post_time DESC
        `;
      let postResult;
      const queryString = target == "all" ? queryAllPosts : queryUserPosts;
      if (userId == target) {
        postResult = await connection.query(queryString, [
          loggedUserId,
          userId,
        ]);
      } else {
        postResult = await connection.query(queryString, [
          userId,
          userId,
          followerList,
        ]);
      }

      res.json({ success: true, post: { postResult: postResult[0], userId } });
    } catch (error) {
      console.error("Error: ", error.message);
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.get("/api/get-comments/:postId", async (req, res) => {
  const id = req.params.postId;
  if (req.session.uid) {
    try {
      const [result] = await connection.query(
        `select Users.fname, Comments.comment_txt, Comments.comment_time from Comments
         join Users on Comments.user_id = Users.id
         where post_id = ?
         order by Comments.comment_time DESC
         `,
        [id],
      );
      res.json({ success: true, comment: result });
    } catch (error) {
      console.error("Comment fetch error: ", error);
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.post("/api/create-post", upload.none(), async (req, res) => {
  if (req.session.uid) {
    const { post } = req.body;
    const userId = req.session.uid;
    const now = new Date();

    if (post) {
      try {
        await connection.query(
          "insert into Posts(user_id, post_content, post_time) values(?, ?, ?)",
          [userId, post, now],
        );
        res.json({ success: true });
      } catch (error) {
        console.log("Message post error", error.message);
        res.json({ success: false });
      }
    }
  }
});

app.post("/api/upload-comment/:postId", upload.none(), async (req, res) => {
  if (req.session.uid) {
    const { comment } = req.body;
    const userId = req.session.uid;
    const postId = req.params.postId;
    const now = new Date();

    if (comment) {
      try {
        await connection.query(
          "insert into Comments(user_id, post_id, comment_txt, comment_time) values(?, ?, ?, ?)",
          [userId, postId, comment, now],
        );
        res.json({ success: true });
      } catch (error) {
        console.log("Comment upload error: ", error.message);
        res.json({ success: false });
      }
    }
  } else {
    res.json({ success: false });
  }
});

app.get("/api/get-user-stat/:target", async (req, res) => {
  if (req.session.uid) {
    try {
      const loggedUserId = req.session.uid;
      const target = req.params.target;
      const userId = target == "current" ? loggedUserId : target;

      const [result] = await connection.query(
        `
        select
          Users.fname,
          Users.username,
          Users.bio,
          Users.email,
          Users.date_joined,

          (
            select count(*) from Posts
            where Posts.user_id = Users.id
          ) as number_of_posts,
          
          (
            select count(*) from Followers
            where Followers.follower_id = Users.id
          ) as number_of_following,

          (
            select count(*) from Followers
            where Followers.followed_user_id = Users.id
          ) as number_of_followers,

          (
            select count(*) from Followers
            where Followers.follower_id = ? and Followers.followed_user_id = Users.id
          ) as I_follow_them
           
          from Users
          where Users.id = ?
        `,
        [loggedUserId, userId],
      );

      res.json({
        success: true,
        data: { result, own: userId == loggedUserId },
      });
    } catch (error) {
      console.error("Error fetching the user detail: ", error.message);
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.get("/api/get-followers/:target", async (req, res) => {
  if (req.session.uid) {
    try {
      const target = req.params.target;
      const loggedUserId = req.session.uid;
      const userId = target == "current" ? loggedUserId : target;
      const queryString = `select
          Users.fname,
          Users.username,
          Users.id,
          (
            select count(*)
            from Followers
            where Followers.followed_user_id = Users.id and Followers.follower_id = ?
          ) as I_follow_them

        from Followers
        join Users on Followers.follower_id = Users.id
        where Followers.followed_user_id = ?`;

      const own = userId == loggedUserId;
      let result;
      if (own) {
        result = await connection.query(queryString, [userId, userId]);
      } else {
        result = await connection.query(queryString, [loggedUserId, userId]);
        console.log(result[0]);
      }

      res.json({ success: true, data: result[0], currentUser: loggedUserId });
    } catch (error) {
      console.error("Error fetching followers", error.message);
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.get("/api/get-following/:target", async (req, res) => {
  if (req.session.uid) {
    try {
      const target = req.params.target;
      const loggedUserId = req.session.uid;
      const userId = target == "current" ? loggedUserId : target;
      const queryString = ` select
          Users.fname,
          Users.username,
          Users.id,
          (
            select count(*)
            from Followers
            where Followers.followed_user_id = Users.id and Followers.follower_id = ?
          ) as I_follow_them
        from Followers
        join Users on Followers.followed_user_id = Users.id
        where Followers.follower_id = ?`;
      const own = userId == loggedUserId;
      let result;
      if (own) {
        result = await connection.query(queryString, [userId, userId]);
      } else {
        result = await connection.query(queryString, [loggedUserId, userId]);
      }
      res.json({ success: true, data: result[0], currentUser: loggedUserId });
    } catch (error) {
      console.error("Error fetching followers", error.message);
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.post("/api/follow-user/:id", async (req, res) => {
  if (req.session.uid) {
    try {
      const userId = req.session.uid;
      const followedUser = req.params.id;
      if (userId == followedUser) {
        return res.json({
          success: false,
          message: "You can't follow your self!",
        });
      }
      await connection.query(
        "insert into Followers (follower_id, followed_user_id) values (?, ?)",
        [userId, followedUser],
      );
      res.json({ success: true });
    } catch (error) {
      console.log("Error following the user", error.message);
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.post("/api/unfollow-user/:id", async (req, res) => {
  if (req.session.uid) {
    try {
      const userId = req.session.uid;
      const followedUser = req.params.id;
      await connection.query(
        "delete from Followers where follower_id = ? and followed_user_id = ?",
        [userId, followedUser],
      );
      res.json({ success: true });
    } catch (error) {
      console.log("Error unfollowing the user", error.message);
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.post("/api/like-post/:postId", async (req, res) => {
  if (req.session.uid) {
    try {
      const userId = req.session.uid;
      const postId = req.params.postId;

      await connection.query(
        "insert into Likes (user_id, post_id) values(?, ?)",
        [userId, postId],
      );

      res.json({ success: true });
    } catch (error) {
      console.log("Error liking the post.");
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.post("/api/unlike-post/:postId", async (req, res) => {
  if (req.session.uid) {
    try {
      const userId = req.session.uid;
      const postId = req.params.postId;

      await connection.query(
        "delete from Likes where user_id = ? and post_id = ?",
        [userId, postId],
      );

      res.json({ success: true });
    } catch (error) {
      console.error("Error liking the post.");
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.put("/api/edit-profile", upload.none(), async (req, res) => {
  if (req.session.uid) {
    try {
      const { fname, username, email, bio } = req.body;
      const id = req.session.uid;

      await connection.query(
        "update Users set fname = ?, username = ?, email = ?, bio = ? where id = ?",
        [fname, username, email, bio, id],
      );
      res.json({ success: true, message: "Successfully updated" });
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        const message = error.message;

        if (message.includes("Users.email")) {
          return res.json({
            success: false,
            message: "The email is already linked to another account.",
          });
        }

        if (message.includes("Users.username")) {
          return res.json({ success: false, message: "Username is taken." });
        }
      }
      console.error("Error submitting the edit.", error.message);
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.put("/api/edit-post/:postId", upload.none(), async (req, res) => {
  if (req.session.uid) {
    try {
      const id = req.params.postId;
      const { post } = req.body;
      const now = new Date();

      if (post) {
        await connection.query(
          "update Posts set post_content = ?, post_time = ? where id = ?",
          [post, now, id],
        );
        res.json({ success: true });
      } else {
        res.json({ success: false });
      }
    } catch (error) {
      console.error("Error in editing the post: ", error.message);
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

app.delete("/api/delete-post/:postId", async (req, res) => {
  if (req.session.uid) {
    try {
      const id = req.params.postId;
      await connection.query("delete from Posts where id = ?", [id]);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting the post: ", error.message);
      res.json({ success: false });
    }
  } else {
    res.json({ success: false });
  }
});

if (!isVercel) {
  app.listen(PORT, () => console.log("Server is running at port ", PORT));
}

export default app;
