import { Router, type IRouter } from "express";
import healthRouter from "./health";
import playersRouter from "./players";
import leaderboardRouter from "./leaderboard";
import sessionsRouter from "./sessions";

const router: IRouter = Router();

router.use(healthRouter);
router.use(playersRouter);
router.use(leaderboardRouter);
router.use(sessionsRouter);

export default router;
