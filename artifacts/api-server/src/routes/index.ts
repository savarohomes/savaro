import { Router, type IRouter } from "express";
import express from "express";
import healthRouter from "./health";
import cartRouter from "./cart";
import productsRouter from "./products";
import ordersRouter from "./orders";
import razorpayRouter from "./razorpay";
import adminRouter from "./admin";
import feedRouter from "./feed";
import slidesRouter from "./slides";
import uploadRouter, { UPLOAD_DIR } from "./upload";
import blogsRouter from "./blogs";
import experiencesRouter from "./experiences";

const router: IRouter = Router();

router.use("/uploads", express.static(UPLOAD_DIR));

router.use(healthRouter);
router.use(cartRouter);
router.use(productsRouter);
router.use(ordersRouter);
router.use(razorpayRouter);
router.use(adminRouter);
router.use(feedRouter);
router.use(slidesRouter);
router.use(uploadRouter);
router.use(blogsRouter);
router.use(experiencesRouter);

export default router;
