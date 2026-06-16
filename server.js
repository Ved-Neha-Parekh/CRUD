import express from "express";
import connectDb from "./src/config/db.js";
import env from "./src/config/env_config.js";
import authRouter from "./src/routes/auth.route.js";
import userRouter from "./src/routes/user.route.js";

const PORT = env.PORT || 8081;

const app = express();

app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/users",userRouter);

connectDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(
        `Server start on port ${PORT} and url: http://localhost:${PORT}`,
      );
    });
  })
  .catch((error) => {
    console.error(`Error: ${error.message}`);
  });

