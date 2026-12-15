import {Router} from 'express'
import { getTimeData } from './getTime.js'
const configRoutes= Router()
configRoutes.get('/getTime',getTimeData)

export default configRoutes