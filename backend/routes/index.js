import { Router } from "express";
import authRoutes from "./auth/auth.routes.js";
import adminRoutes from "./admin/admin.routes.js";
import configRoutes from "./config/config.routes.js";
const rootRouter=Router()
rootRouter.use('/auth',authRoutes)
rootRouter.use('/admin',adminRoutes)
rootRouter.use('/config',configRoutes)
export default rootRouter