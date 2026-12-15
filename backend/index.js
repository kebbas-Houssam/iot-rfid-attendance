import express from 'express'
import { PORT } from './secrets.js'
import rootRouter from './routes/index.js'
import { PrismaClient } from '@prisma/client'
import cors from "cors";
const app = express()
app.use(cors({ origin: "*" }));
app.use(express.json())
app.get('/', (req, res) => { res.status(200).send('Welcome To Server') })
app.use('/', rootRouter)
export const prismaClient = new PrismaClient({log:['query']})
app.listen(PORT, () => { console.log('listening on Port ' + PORT) })